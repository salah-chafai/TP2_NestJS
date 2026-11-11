import { IsString, Length, MinLength } from 'class-validator';
import { validationMessages as messages } from './validation-messages';

export class CreateTodoDto {
  @IsString({ message: messages.nameLength })
  @Length(3, 50, { message: messages.nameLength })
  name: string;

  @IsString({ message: messages.descriptionLength })
  @MinLength(10, { message: messages.descriptionLength })
  description: string;
}
