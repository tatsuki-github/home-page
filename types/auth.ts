import { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      email: string;
    } & DefaultSession['user'];
  }

  interface User {
    email: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    email: string;
  }
}

