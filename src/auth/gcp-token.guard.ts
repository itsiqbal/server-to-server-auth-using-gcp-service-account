// src/auth/gcp-token.guard.ts
import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Request } from 'express';
import { OAuth2Client } from 'google-auth-library';

const client = new OAuth2Client();

@Injectable()
export class GcpTokenGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException(
        'Missing or invalid authorization header',
      );
    }

    const token = authHeader.substring(7);

    try {
      const ticket = await client.verifyIdToken({
        idToken: token,
        audience: process.env.OMS_SERVICE_URL, // your OMS URL
      });

      const payload = ticket.getPayload();
      if (!payload) {
        throw new UnauthorizedException('Invalid token payload');
      }
      
      const expectedEmail = `oms-invoker@${process.env.GCP_PROJECT_ID}.iam.gserviceaccount.com`;

      if (payload.email !== expectedEmail && payload.sub !== expectedEmail) {
        throw new ForbiddenException('Unauthorized service account');
      }

      // Attach user info for downstream use
      (req as any).user = {
        email: payload.email,
        ...payload,
      };

      return true;
    } catch (error) {
      console.error('GCP token validation error:', error);
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
