import { Injectable } from '@nestjs/common';
import { GoogleAuth, Impersonated, IdTokenClient } from 'google-auth-library';

@Injectable()
export class AppService {
  private auth: GoogleAuth;
  private targetAudience: string = process.env.SERVICE_URL || 'SERVICE_URL';

  constructor() {
    // Automatically detects credentials from GCP metadata server
    this.auth = new GoogleAuth();
  }

  async createOIDCToken(): Promise<{ token: string }> {
    const headers = await this.getIdToken();
    // console.log(headers);

    const authorization = headers.get('authorization');

    if (!authorization) {
      throw new Error('Failed to generate identity token');
    }

    // Extract raw ID token
    return { token: authorization.replace('Bearer ', '') };
  }

  private getIdToken = async (): Promise<Headers> => {
    const client = await this.auth.getIdTokenClient(this.targetAudience);
    const headers = await client.getRequestHeaders();
    return headers;
  };

  public generateIdentityTokenWithTargetImpersonation =
    async (): Promise<string> => {
      // Source credentials (ADC)
      const sourceClient = await this.auth.getClient();

      const targetServiceAccount =
        'target-service-account@gcp-learning-481910.iam.gserviceaccount.com';

      // Impersonate target Service Account
      const impersonatedClient = new Impersonated({
        sourceClient,
        targetPrincipal: targetServiceAccount,
        targetScopes: ['https://www.googleapis.com/auth/cloud-platform'],
        lifetime: 120, //this is seconds
      });

      // Create ID token client
      const idClient = new IdTokenClient({
        targetAudience: process.env.OMS_SERVICE_URL || '',
        idTokenProvider: impersonatedClient,
      });

      // Get request headers
      const headers = await idClient.getRequestHeaders();

      const authorization = headers.get('authorization');

      if (!authorization) {
        throw new Error('Failed to generate identity token');
      }

      // Extract raw ID token
      return authorization.replace('Bearer ', '');
    };
}
