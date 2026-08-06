import type { Handler } from '@netlify/functions';
import serverless from 'serverless-http';
import app from '../../src/app';

export const handler: Handler = serverless(app);
