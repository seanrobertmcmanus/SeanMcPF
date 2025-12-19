# SMPF-LD - Lambda Functions

This directory contains Lambda functions for the Portfolio project. In development, functions run in an Express server that simulates AWS Lambda invocations.

## Project Structure

```
SMPF-LD/
├── handlers/          # Lambda function handlers
│   ├── example.js     # Example Lambda function
│   └── health.js      # Health check function
├── lib/               # Shared utilities
│   └── db.js          # Database connection utilities
├── index.js           # Local Lambda simulator (Express)
├── package.json
├── Dockerfile
└── docker-compose.yml
```

## Local Development

### Running Locally

```bash
# Install dependencies
pnpm install

# Start the Lambda simulator
pnpm run dev
```

The simulator will be available at `http://localhost:9000`

### Available Endpoints

**Lambda Invocation Format:**
```bash
POST http://localhost:9000/invoke/{functionName}
Content-Type: application/json

{
  "key": "value"
}
```

**Direct Access Endpoints:**
- `GET /health` - Health check
- `POST /example` - Example function

### Adding New Lambda Functions

1. Create a new handler file in `handlers/`
2. Export an async function that accepts an `event` parameter
3. Return an object with `statusCode`, `headers`, and `body`
4. Add the handler to the switch statement in `index.js`

Example:
```javascript
// handlers/myFunction.js
export async function myFunctionHandler(event) {
  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
    body: JSON.stringify({
      message: 'Success',
      data: event
    })
  };
}
```

## Database Access

The `lib/db.js` module provides PostgreSQL connection utilities:

```javascript
import { query } from '../lib/db.js';

const result = await query('SELECT * FROM users WHERE id = $1', [userId]);
```

## AWS Deployment

For production deployment to AWS Lambda:

1. Each handler will be packaged separately
2. Use AWS Lambda Layers for shared dependencies
3. Connect to RDS PostgreSQL instance
4. Configure appropriate IAM roles and VPC settings
5. Set environment variables through AWS Lambda console or CloudFormation

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection string
- `PORT` - Port for local development server (default: 9000)
- `AWS_REGION` - AWS region for Lambda deployment
- `NODE_ENV` - Environment (development/production)

