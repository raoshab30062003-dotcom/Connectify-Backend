\# Connectify – Social Media Platform (Backend)



Connectify is a social media platform backend built with Node.js and Express.js. It provides APIs for user authentication, posts, comments, likes, friendships, stories, notifications, and messaging.



The backend also uses Socket.IO to support real-time messaging and online user presence.



\## Features



\- User authentication with JWT

\- Password hashing using bcrypt

\- Google authentication integration

\- User management

\- Friend requests and friendships

\- Follow functionality

\- Create and manage posts

\- Like and comment functionality

\- Stories and story views

\- Notifications

\- Real-time messaging using Socket.IO

\- Online/offline user presence

\- Typing indicators and read receipts

\- File uploads for images and videos

\- Email functionality using Nodemailer



\## Tech Stack



\- Node.js

\- Express.js

\- MySQL

\- mysql2

\- Socket.IO

\- JSON Web Tokens (JWT)

\- bcrypt

\- Google Auth Library

\- Multer

\- Nodemailer

\- dotenv



\## Project Structure



```text

backend/

├── config/

│   └── db.js

├── controllers/

├── middleware/

├── model/

├── Routes/

├── Services/

├── uploads/

│   ├── images/

│   └── videos/

├── utils/

│   ├── generateToken.js

│   └── sendEmail.js

├── app.js

└── package.json

```



\## Getting Started



\### 1. Clone the repository



```bash

git clone https://github.com/raoshab30062003-dotcom/Connectify-Backend.git

```



\### 2. Navigate to the backend directory



```bash

cd Connectify-Backend/backend

```



\### 3. Install dependencies



```bash

npm install

```



\### 4. Configure environment variables



Create a `.env` file in the backend directory:



```env

PORT=3000

DB\_HOST=localhost

DB\_USER=root

DB\_PASSWORD=your\_mysql\_password

DB\_NAME=connectify

JWT\_SECRET=your\_jwt\_secret

FRONTEND\_URL=http://localhost:5173

```



Replace the example values with your actual configuration. Never upload your `.env` file or expose credentials publicly.



\### 5. Start the development server



```bash

npm run dev

```



To start normally:



```bash

npm start

```



\## Authentication



Connectify uses JSON Web Tokens (JWT) for authentication.



\- Tokens are signed using `JWT\_SECRET`.

\- Tokens contain the authenticated user's ID.

\- Token expiration is set to 1 day.

\- Protected routes use authentication middleware to verify tokens.



\## Real-Time Communication



Socket.IO is used for real-time communication, including:



\- Sending and receiving messages

\- Online/offline user status

\- Typing indicators

\- Message read receipts



\## API Base URL



```text

http://localhost:3000

```



The backend exposes API routes for authentication, users, friends, posts, likes, comments, notifications, stories, and messages.



\## Related Repository



\*\*Frontend:\*\* https://github.com/raoshab30062003-dotcom/Connectify-Frontend



\## Author



\*\*Rohit Yadav\*\*



GitHub: https://github.com/raoshab30062003-dotcom



\---



This project was developed as a learning and portfolio project to practise backend development, REST APIs, authentication, database integration, and real-time communication.

