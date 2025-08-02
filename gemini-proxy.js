// File: netlify/functions/gemini-proxy.js

// This is a Netlify serverless function.
// It acts as a secure intermediary between your frontend and the Gemini API.

exports.handler = async function (event, context) {
  // 1. Check for the correct HTTP method.
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405, // Method Not Allowed
      body: JSON.stringify({ error: 'Only POST requests are allowed.' }),
    };
  }

  // 2. Securely get the API key from environment variables.
  //    You will set this in your Netlify dashboard, NOT in the code.
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'API key is not configured on the server.' }),
    };
  }

  // 3. The actual Gemini API endpoint.
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

  try {
    // 4. Get the payload (chat history, etc.) sent from your frontend.
    const requestBody = JSON.parse(event.body);

    // 5. Make the request to the Gemini API from the server.
    const apiResponse = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody), // Pass the frontend's payload to Gemini
    });

    if (!apiResponse.ok) {
      // If Gemini API returns an error, pass it back to the frontend.
      const errorData = await apiResponse.json();
      console.error('Gemini API Error:', errorData);
      return {
        statusCode: apiResponse.status,
        body: JSON.stringify(errorData),
      };
    }

    // 6. Get the successful response from Gemini.
    const responseData = await apiResponse.json();

    // 7. Send the successful response back to your frontend.
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(responseData),
    };

  } catch (error) {
    console.error('Proxy Error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'An error occurred in the proxy function.' }),
    };
  }
};
