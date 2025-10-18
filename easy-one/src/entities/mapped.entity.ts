import { ApiProperty } from '@nestjs/swagger';

/**
 * Mapped Entity class
 * This is the target structure that the AWS SES input JSON will be mapped to
 * Demonstrates field mapping from AWS SES format to a simplified structure
 */
export class MappedEntity {
  @ApiProperty({
    description: 'Spam verdict as boolean (PASS = true)',
    example: true
  })
  spam: boolean;

  @ApiProperty({
    description: 'Virus verdict as boolean (PASS = true)',
    example: true
  })
  virus: boolean;

  @ApiProperty({
    description: 'DNS verdicts as boolean (all PASS = true)',
    example: true
  })
  dns: boolean;

  @ApiProperty({
    description: 'Month from mail timestamp as text',
    example: 'september'
  })
  mes: string;

  @ApiProperty({
    description: 'Delayed flag as boolean (> 1000ms = true)',
    example: false
  })
  retrasado: boolean;

  @ApiProperty({
    description: 'Sender email without domain',
    example: '61967230-7A45-4A9D-BEC9-87CBCF2211C9'
  })
  emisor: string;

  @ApiProperty({
    description: 'Recipient emails without domain',
    example: ['recipient']
  })
  receptor: string[];

  /**
   * Constructor for MappedEntity
   * Initializes the entity with default values
   */
  constructor() {
    this.spam = false;
    this.virus = false;
    this.dns = false;
    this.mes = '';
    this.retrasado = false;
    this.emisor = '';
    this.receptor = [];
  }

  /**
   * Create a new instance of MappedEntity
   * Factory method for creating new instances
   */
  static create(): MappedEntity {
    return new MappedEntity();
  }

  /**
   * Convert the entity to a plain object
   * Useful for serialization and testing
   */
  toObject(): Record<string, any> {
    return {
      spam: this.spam,
      virus: this.virus,
      dns: this.dns,
      mes: this.mes,
      retrasado: this.retrasado,
      emisor: this.emisor,
      receptor: this.receptor,
    };
  }
}
