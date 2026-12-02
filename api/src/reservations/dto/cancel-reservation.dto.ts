//예매 취소에 관련된 dto

import { IsNotEmpty } from "class-validator/types/decorator/common/IsNotEmpty";
import { Matches } from "class-validator/types/decorator/string/Matches";
import { MaxLength } from "class-validator/types/decorator/string/MaxLength";
import { IsString } from "class-validator/types/decorator/typechecker/IsString";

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