//이름과 전화번호로 예매를 조회한다.

import { IsInt, IsNotEmpty, IsOptional, IsString, Matches, MaxLength, Min } from "class-validator";

export class SearchReservationsDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(20)
    customerName!: string; //이름

    @IsString()
    @Matches(/^01[016789]-?\d{3,4}-?\d{4}$/, {
        message: '휴대폰 번호 형식이 올바르지 않습니다.',
    })
    customerPhone!: string;

    @IsOptional() //안 보내면 1페이지
    @IsInt()
    @Min(1)
    page?: number;
}