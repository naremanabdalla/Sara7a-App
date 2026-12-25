export const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "Sara7a App API",
    version: "1.0.0",
    description: "Complete API Documentation for Sara7a App (Auth, Users, Messages)",
  },
  servers: [
    {
      url: "https://sara7a-app-iota.vercel.app",
      description: "Production Server (Vercel)",
    },
    {
      url: "http://localhost:3000",
      description: "Local Development Server",
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "apiKey",
        in: "header",
        name: "authorization",
        description: "Enter role prefix + token, e.g.: USER eyJhbGci... or ADMIN eyJhbGci...",
      },
    },
  },
  paths: {
    "/": {
      get: {
        tags: ["General"],
        summary: "Health Check / Welcome",
        responses: { 200: { description: "Welcome to sara7a App API" } },
      },
    },
    "/api/v1/auth": {
      get: {
        tags: ["Auth"],
        summary: "Test Auth Route",
        responses: { 200: { description: "Auth route working" } },
      },
    },
    "/api/v1/auth/signup": {
      post: {
        tags: ["Auth"],
        summary: "Register a new user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  firstName: { type: "string", example: "Narmora" },
                  lastName: { type: "string", example: "ahh" },
                  email: { type: "string", example: "naremanabdalla33@gmail.com" },
                  password: { type: "string", example: "nareman123" },
                  phone: { type: "string", example: "01285614897" },
                  role: { type: "integer", example: 1 },
                },
              },
            },
          },
        },
        responses: { 201: { description: "User registered successfully" } },
      },
    },
    "/api/v1/auth/social-login": {
      post: {
        tags: ["Auth"],
        summary: "Login with Google ID Token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  idToken: { type: "string", example: "eyJhbGciOiJSUzI1NiIs..." },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Social login successful" } },
      },
    },
    "/api/v1/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  email: { type: "string", example: "naremanabdalla33@gmail.com" },
                  password: { type: "string", example: "nareman123" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Login successful" } },
      },
    },
    "/api/v1/auth/refresh-token": {
      post: {
        tags: ["Auth"],
        summary: "Refresh access token",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "Token refreshed" } },
      },
    },
    "/api/v1/auth/confirm-email": {
      patch: {
        tags: ["Auth"],
        summary: "Confirm user email using OTP",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  email: { type: "string", example: "naremanabdalla33@gmail.com" },
                  otp: { type: "string", example: "731584" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Email confirmed" } },
      },
    },
    "/api/v1/auth/resend-otp": {
      patch: {
        tags: ["Auth"],
        summary: "Resend confirmation OTP",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  email: { type: "string", example: "naremanabdalla33@gmail.com" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "OTP resent" } },
      },
    },
    "/api/v1/auth/forget-password": {
      patch: {
        tags: ["Auth"],
        summary: "Send password reset OTP",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  email: { type: "string", example: "naremanabdalla33@gmail.com" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Reset OTP sent" } },
      },
    },
    "/api/v1/auth/reset-password": {
      patch: {
        tags: ["Auth"],
        summary: "Reset password with OTP",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  email: { type: "string", example: "naremanabdalla33@gmail.com" },
                  otp: { type: "string", example: "913981" },
                  newPassword: { type: "string", example: "nareman123" },
                  confirmPassword: { type: "string", example: "nareman123" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Password reset successfully" } },
      },
    },
    "/api/v1/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Logout user",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  flag: { type: "string", example: "logoutFromAll" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Logged out successfully" } },
      },
    },
    "/api/v1/users/profile": {
      get: {
        tags: ["Users"],
        summary: "Get logged-in user profile",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "User profile data" } },
      },
    },
    "/api/v1/users/update-password": {
      patch: {
        tags: ["Users"],
        summary: "Update user password",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  oldPassword: { type: "string", example: "nareman123" },
                  newPassword: { type: "string", example: "nareman123" },
                  confirmPassword: { type: "string", example: "nareman123" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Password updated" } },
      },
    },
    "/api/v1/users/freez-account": {
      patch: {
        tags: ["Users"],
        summary: "Freeze user account",
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: "Account frozen" } },
      },
    },
    "/api/v1/users/upload-file": {
      patch: {
        tags: ["Users"],
        summary: "Upload profile picture / attachment",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  attachments: { type: "string", format: "binary" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "File uploaded successfully" } },
      },
    },
    "/api/v1/users/cover-upload-file": {
      patch: {
        tags: ["Users"],
        summary: "Upload cover images (multiple files)",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                properties: {
                  attachments: {
                    type: "array",
                    items: { type: "string", format: "binary" },
                  },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Cover files uploaded successfully" } },
      },
    },
    "/api/v1/messages/send-message/{receiverId}": {
      post: {
        tags: ["Messages"],
        summary: "Send a message to a user",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "receiverId",
            in: "path",
            required: true,
            schema: { type: "string", example: "6a84ce375db0fab7f3db3b7e" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  content: { type: "string", example: "hi and alsalam aliko2m" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Message sent successfully" } },
      },
    },
    "/api/v1/messages": {
      get: {
        tags: ["Messages"],
        summary: "Get paginated messages",
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", example: 2 } },
          { name: "limit", in: "query", schema: { type: "integer", example: 3 } },
        ],
        responses: { 200: { description: "List of messages" } },
      },
    },
    "/api/v1/messages/{messageId}/read": {
      patch: {
        tags: ["Messages"],
        summary: "Toggle message read status",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "messageId",
            in: "path",
            required: true,
            schema: { type: "string", example: "6a9797ddfcf2aeab285842ea" },
          },
        ],
        responses: { 200: { description: "Read status toggled" } },
      },
    },
    "/api/v1/messages/{messageId}/favrite": {
      patch: {
        tags: ["Messages"],
        summary: "Toggle message favorite status",
        security: [{ BearerAuth: [] }],
        parameters: [
          {
            name: "messageId",
            in: "path",
            required: true,
            schema: { type: "string", example: "6a9797ddfcf2aeab285842ea" },
          },
        ],
        responses: { 200: { description: "Favorite status toggled" } },
      },
    },
  },
};