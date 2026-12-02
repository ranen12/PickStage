import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { SearchReservationsDto } from './dto/search-reservation.dto';
import { CancelReservationDto } from './dto/cancel-reservation.dto';

@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) {}

  //POST /reservations/search
  //이름과 전화번호가 URL에 남지 않도록 GET 대신 POST + body로 받는다.
  //조회라고 다 GET으로 해야하는것은 아니다. 민감한 정보는 POST로 받는다.
  @Post('search')
  @HttpCode(200)//조회라서 201(생성됨) 대신 200(성공)으로 응답한다.
  search(@Body() dto: SearchReservationsDto) {
    return this.reservationsService.search(
      dto.customerName,
      dto.customerPhone,
      dto.page
    );
  }

  //POST /reservation/{예약번호}/cancel
  @Post(':reservationNo/cancel')// post로 받는 이유는 취소할때도 민감한 정보(이름, 전화번호)를 body로 받기 위해서이다.
  @HttpCode(200) //취소 성공시 200으로 응답
  cancel(
    @Param('reservationNo') reservationNo: string,
    @Body() dto: CancelReservationDto,
  ) {
    return this.reservationsService.cancel(
      reservationNo,
      dto.customerName,
      dto.customerPhone
    );
  }
}
