import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { SearchReservationsDto } from './dto/search-reservation.dto';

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
}
