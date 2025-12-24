import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { AppService } from './app.service';
import { GcpTokenGuard } from './auth/gcp-token.guard';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @Get('/get-id-token')
  async getHello(): Promise<{ token: string }> {
    return this.appService.createOIDCToken();
  }

  @Get('/get-id-token-with-imp')
  async getIdTokenWithImp(): Promise<string> {
    return this.appService.generateIdentityTokenWithTargetImpersonation();
  }

  @Get('/get-action-link')
  @UseGuards(GcpTokenGuard)
  getActionLink(@Req() req: Request) {
    // Access verified user info
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const user = (req as any).user;

    return {
      message: 'Authorized',
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      user,
      actionLink: 'https://its-iqbal.com/action/123', // replace with your logic
    };
  }
}
