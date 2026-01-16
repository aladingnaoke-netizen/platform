import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';

export const GetCurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    if (data) {
      return request.user[data];
    }
    return request.user;
  }
);

export const Public = () => () => true;

export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
