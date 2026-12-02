//이름과 전화번호로 예매를 조회한다.

import { IsNotEmpty } from "class-validator/types/decorator/common/IsNotEmpty";
import { IsOptional } from "class-validator/types/decorator/common/IsOptional";
import { Min } from "class-validator/types/decorator/number/Min";
import { Matches } from "class-validator/types/decorator/string/Matches";
import { MaxLength } from "class-validator/types/decorator/string/MaxLength";
import { IsInt } from "class-validator/types/decorator/typechecker/IsInt";
import { IsString } from "class-validator/types/decorator/typechecker/IsString";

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