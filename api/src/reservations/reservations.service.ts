import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { logger } from 'src/config/logger';
import { PrismaService } from 'src/prisma/prisma.service';

const PAGE_SIZE = 5; //한 페이지에 보여줄 예약 수

@Injectable()
export class ReservationsService {
    constructor(private readonly prisma: PrismaService){}

    async search(customerName: string, customerPhone: string, page = 1){

      logger.info(`searchReservations start: ${customerName}, ${customerPhone},`);
      const phone = customerPhone.replace(/-/g, '');//하이픈 제거

      const where = {customerName, customerPhone : phone};

      //전체 개수와 현재 페이지 목록을 함께 가져온다.
      //두 쿼리를 따로 실행하면 그 사이에 새 예약이 생길수 있기에  두 쿼리를 트랜잭션으로 묶었음.
      const [total, rows] = await this.prisma.$transaction([
        this.prisma.reservation.count({where}),
        this.prisma.reservation.findMany({
            where,
            orderBy: {createdAt: 'desc'}, //최신순
            skip: (page -1) * PAGE_SIZE, //앞 페이지 분량은 건너뛴다.
            take: PAGE_SIZE, // 한 페이지 분량만 가져온다.
            select: {
              reservationNo: true, //예약번호
              totalAmount: true, //총 결제금액
              reservationStatus: true, //예약상태
              createdAt: true, //예매일
              schedule: { 
                select: { 
                    startAt: true, //상영시작
                    stage: { select: { title: true, posterUrl: true, category: true}}, //category: 화면에 공연 종류(연극 등) 표시용
                },
              },
              scheduleSeats: { //이 예약이 현재 점유 중인 좌석
                select :{ 
                  seat : { 
                    select: { 
                        seatCode: true, }}},
                    orderBy: [
                        {seat: { rowName: 'asc'}},
                        {seat: { seatNumber: 'asc'}},
                  ],
                },
            },
                
        }),
      ]);

      //화면에 필요한 모습으로 바꾼다.
      const items = rows.map((row) =>({
        reservationNo: row.reservationNo,
        title: row.schedule.stage.title,
        category: row.schedule.stage.category, //공연 종류 (MUSICAL, PLAY 등)
        posterUrl: row.schedule.stage.posterUrl,
        startAt: row.schedule.startAt, //취소된 예약은 좌석 연결이 끊겨 빈 배열이 된다.
        seatCodes: row.scheduleSeats.map((s) => s.seat.seatCode),
        totalAmount: row.totalAmount,
        reservatedAt: row.createdAt,
        status: row.reservationStatus,
      }));
      logger.info(`searchReservations end: ${customerName}, ${customerPhone}, total: ${total}, items: ${items.length}`);
      return{
        items,
        page,
        pageSize: PAGE_SIZE,
        total,
        hasNext: page * PAGE_SIZE < total, //지금까지 보여준 개수가 전체보다 적으면 다음페이지가 있다는 뜻 3페이지면 15< 12라 false 가 된다.
      };
    }

    /**
     * 예매 취소
     * 예약을 CANCELLED로  바꾸고, 점유하던 좌석을 다시 AVAILABLE로 되돌린다.
     * 예약번호+ 이름 + 전화번호 세개가 다 맞아야 취소가 된다
     * 예매조회 API가 예약번호를 돌려준다. 
     * 예매조회(이름+번호 입력) > 목록에 reservationNo 포함 > 예매취소 클릭> reservationNo 와 ,
     * 조회시 입력한 이름+ 번호까지 함께 보낸다.
     * 
     * 확정API는 쿠키로 본인을 확인했으나, 취소는 쿠키를 쓰지 않는다.
     */

    async cancel(reservationNo: string, customerName: string, customerPhone: string){
        logger.info(`cancelReservation start: ${reservationNo}, ${customerName}, ${customerPhone}`);
        const phone = customerPhone.replace(/-/g, ''); //하이픈 제거
        
        return this.prisma.$transaction(async (tx) => { 
            //예약찾기 (에러메시지를 정확히 주기 위한 조회)
          const reservation = await tx.reservation.findUnique({
            where: {reservationNo}, 
            select: {
              id: true,
              customerName: true,
              customerPhone: true,
              reservationStatus: true, 
              schedule: { select: {startAt: true} }, 
            },
            });
            //예약이 없거나, 이름/번호가 다르면 거절한다.
            //예약 번호가 존재하는지 여부는 숨기기 위해 일관성있게 거절한다.
            if(
                !reservation ||
                reservation.customerName !== customerName ||
                reservation.customerPhone !== phone 
            ) {
                throw new NotFoundException('예약 정보를 찾을 수 없습니다');
            }

            //취소할 수 있는 상태인지 확인한다.
            if(reservation.reservationStatus === 'CANCELLED'){
                throw new ConflictException('이미 취소된 예약입니다.');
            }

            if(reservation.schedule.startAt <= new Date()){
                throw new BadRequestException('이미 시작된 공연은 취소할 수 없습니다');
            }

            //조건부 UPDATE : 아직 CONFIRMED (예약확정)인 경우에만 CANCELLED로 바꾼다. (동시성 문제 방지)
            //위에서 확인했더라도 동시 요청을 막기 위해 다시 조건을 건다.
            const cancelled = await tx.reservation.updateMany({
              where: {id: reservation.id,
              reservationStatus: 'CONFIRMED' //예매확정을
            },
            data: {reservationStatus: 'CANCELLED'}, //취소상태로 변경
            });//update에 where 조건을 걸면, 조건에 맞는 row가 없으면 아무것도 안하고 count=0을 반환한다.

            if(cancelled.count === 0){
              //1~2번 사이에 다른 요청이 먼저 취소한 경우
              throw new ConflictException('이미 취소된 예약입니다.');
            }
            
            //이 예약한 공연 좌석을 다시 판매 가능 상태로 되돌린다.
            const released = await tx.scheduleSeat.updateMany({
              where: {
                reservationId: reservation.id,
                seatStatus: 'SOLD',
              },
              data: {seatStatus: 'AVAILABLE',
              reservationId: null, //예약 연결 해제, 반드시 비워야 다시 HOLD 가능
              }
            });
            
            logger.info(`cancelReservation end: ${reservationNo}, ${customerName}, ${customerPhone}, releasedSeatCount: ${released.count}`);
            return{
                message: '예매가 취소되었습니다.',
                reservationNo,
                releasedSeatCount: released.count, 
            }
        })

        
    }
}


//예약이 많아지면 느려질수 있음. Reservation에 index 를 걸어 속도를 개선할수있다.