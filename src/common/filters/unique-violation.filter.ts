import { ArgumentsHost, Catch, ConflictException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { QueryFailedError } from 'typeorm';

const PG_UNIQUE_VIOLATION = '23505';

// Transforme une violation de contrainte d'unicité (username, email, cin, designation...) en 409.
// Toute autre erreur de base de données est laissée au filtre par défaut de Nest (500 + log).
@Catch(QueryFailedError)
export class UniqueViolationFilter extends BaseExceptionFilter {
  catch(exception: QueryFailedError, host: ArgumentsHost): void {
    const { code, detail } = exception.driverError as { code?: string; detail?: string };
    if (code !== PG_UNIQUE_VIOLATION) return super.catch(exception, host);

    const field = /Key \((.+?)\)=/.exec(detail ?? '')?.[1] ?? 'unique';
    super.catch(new ConflictException(`La valeur du champ ${field} existe déjà.`), host);
  }
}
