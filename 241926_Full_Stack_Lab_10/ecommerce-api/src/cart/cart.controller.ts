import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { ParseSizePipe } from '../common/pipes/parse-size.pipe';
import { CartService } from './cart.service';
import { AddToCartDto, ChangeSizeDto, UpdateQtyDto } from './dto/cart.dto';

// No :userId in the URL anymore - the cart owner comes from the login token (@CurrentUser()),
// so nobody can open or edit someone else's cart.
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@CurrentUser() user: AuthUser) {
    return this.cartService.getCart(user.id);
  }

  @Post()
  addItem(@CurrentUser() user: AuthUser, @Body() dto: AddToCartDto) {
    return this.cartService.addItem(user.id, dto.productId, dto.size);
  }

  @Patch('quantity')
  updateQty(@CurrentUser() user: AuthUser, @Body() dto: UpdateQtyDto) {
    return this.cartService.updateQty(user.id, dto.productId, dto.size, dto.qty);
  }

  @Patch('size')
  changeSize(@CurrentUser() user: AuthUser, @Body() dto: ChangeSizeDto) {
    return this.cartService.changeSize(user.id, dto.productId, dto.size, dto.newSize);
  }

  @Delete('items/:productId/:size')
  removeItem(
    @CurrentUser() user: AuthUser,
    @Param('productId', ParseIntPipe) productId: number,
    @Param('size', ParseSizePipe) size: string,
  ) {
    return this.cartService.removeItem(user.id, productId, size);
  }

  @Delete()
  clear(@CurrentUser() user: AuthUser) {
    return this.cartService.clear(user.id);
  }
}
