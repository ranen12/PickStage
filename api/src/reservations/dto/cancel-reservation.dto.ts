//예매 취소에 관련된 dto

import { IsNotEmpty, IsString, Matches, MaxLength } from "class-validator";

export class CancelReservationDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    customerName!:string; //예매자 이름

    @IsString()
    @Matches(/^01[016789]-?\d{3,4}-?\d{4}$/, {
        message: '휴대폰 번호 형식이 올바르지 않습니다.',
    })
    customerPhone!: string;
}