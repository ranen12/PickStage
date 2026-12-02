import { Injectable } from '@nestjs/common';
import { logger } from 'src/config/logger';
import { PrismaService } from 'src/prisma/prisma.service';

const PAGE_SIZE = 5; //한 페이지에 보여줄 예약 수

@Injectable()
export class ReservationsService {
    constructor(private readonly prisma: PrismaService){}

    async search(customerName: string, customerPhone: string, page = 1){

      logger.info(`searchReservations: ${customerName}, ${customerPhone},`);
      const phone = customerPhone.replace(/-/g, '');//하이픈 제거

      const where = {customerName, costomerPhone : phone};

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
                    stage: { select: { title: true, posterUrl: true}},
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
        posterUrl: row.schedule.stage.posterUrl,
        startAt: row.schedule.startAt, //취소된 예약은 좌석 연결이 끊겨 빈 배열이 된다.
        seatCodes: row.scheduleSeats.map((s) => s.seat.seatCode),
        totalAmount: row.totalAmount,
        reservatedAt: row.createdAt,
        status: row.reservationStatus,
      }));
      logger.info(`searchReservations: ${customerName}, ${customerPhone}, total: ${total}, items: ${items.length}`);
      return{
        items,
        page,
        pageSize: PAGE_SIZE,
        total,
        hasNext: page * PAGE_SIZE < total, //지금까지 보여준 개수가 전체보다 적으면 다음페이지가 있다는 뜻 3페이지면 15< 12라 false 가 된다.
      };
    }
}


//예약이 많아지면 느려질수 있음. Reservation에 index 를 걸어 속도를 개선할수있다.