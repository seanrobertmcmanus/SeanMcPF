import { query } from '../lib/db.js';

/**
 * Example Lambda handler
 * @param {Object} event - Lambda event object
 * @returns {Object} Lambda response object
 */
export async function exampleHandler(event) {
  console.log('Example handler invoked with event:', JSON.stringify(event));

  try {
    // Example: Query the database
    const result = await query('SELECT NOW() as current_time');
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        message: 'Example Lambda function executed successfully',
        timestamp: result.rows[0].current_time,
        service: 'SMPF-LD',
        event: event
      })
    };
  } catch (error) {
    console.error('Error in example handler:', error);
    
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify({
        error: 'Internal server error',
        message: error.message
      })
    };
  }
}

