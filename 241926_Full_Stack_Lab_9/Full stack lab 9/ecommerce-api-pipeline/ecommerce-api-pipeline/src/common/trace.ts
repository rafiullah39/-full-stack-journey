import { Logger } from '@nestjs/common';

// Prints each stage of the request pipeline so you can SEE the order in the terminal.
// Turn it off with:  PIPELINE_TRACE=off npm run start:dev
const logger = new Logger('Pipeline');

export function trace(step: string, message: string) {
  if (process.env.PIPELINE_TRACE === 'off') return;
  logger.log(`${step.padEnd(22)} ${message}`);
}
