import { Body, Controller, Get, Param, Patch, Post, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { TimeoutInterceptor } from '../common/interceptors/timeout.interceptor';
import { CheckoutDto } from './dto/checkout.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { OrdersService } from './orders.service';

// Controller-level interceptor: applies to every route in this controller.
@UseInterceptors(TimeoutInterceptor)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  placeOrder(@CurrentUser() user: AuthUser, @Body() dto: CheckoutDto) {
    return this.ordersService.placeOrder(user.id, dto);
  }

  @Get('my') // keep above ':orderId'
  findMine(@CurrentUser() user: AuthUser) {
    return this.ordersService.findMine(user.id);
  }

  @Roles('admin')
  @UseGuards(RolesGuard)
  @Get()
  findAll() {
    return this.ordersService.findAll();
  }

  @Get(':orderId')
  findOne(@Param('orderId') orderId: string, @CurrentUser() user: AuthUser) {
    return this.ordersService.findOne(orderId, user);
  }

  @Patch(':orderId/cancel')
  cancel(@Param('orderId') orderId: string, @CurrentUser() user: AuthUser) {
    return this.ordersService.cancel(orderId, user);
  }

  @Roles('admin')
  @UseGuards(RolesGuard)
  @Patch(':orderId/status')
  updateStatus(@Param('orderId') orderId: string, @Body() dto: UpdateStatusDto) {
    return this.ordersService.updateStatus(orderId, dto.status);
  }
}
