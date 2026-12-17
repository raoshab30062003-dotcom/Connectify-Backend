const db=require('../config/db');

class User{

static async create(name,email,password){
    const [result]=await db.execute(
        `INSERT INTO users (name,email,password) VALUES (?,?,?)`,[name,email,password]);
    
        return result;
}    

 static async findByEmail(email) {

        const [rows] = await db.execute(
        `SELECT
            id AS id,
            name AS name,
            email AS email,
            password AS password,
            profile_image AS profile_image,
            created_at AS created_at
         FROM users
         WHERE email = ?`,
        [email]
    );

    return rows[0];
    
    }

   static async findById(id) {

        const [rows] = await db.execute(
            `SELECT id, name, email, profile_image, created_at
             FROM users
             WHERE id = ?`,
            [id]
        );

        return rows[0];
    }

   static async updateProfile(userId, name, profileImage) {
    const [result] = await db.execute(
        `UPDATE users SET name = ?, profile_image = COALESCE(?, profile_image) WHERE id = ?`,
        [name, profileImage, userId]
    );
    return result;
}

    static async searchUsers(search, userId) {

    const [rows] = await db.execute(
        `SELECT
            id,
            name,
            email,
            profile_image
         FROM users
         WHERE (name LIKE ?)
         AND id != ?`,
        [`%${search}%`, userId]
    );

    return rows;
    }

    static async getSuggestions(userId) {

    const [rows] = await db.execute(
        `SELECT
            u.id,
            u.name,
            u.email,
            u.profile_image
         FROM users u
         WHERE u.id != ?

         AND NOT EXISTS (
             SELECT 1
             FROM friend_requests fr
             WHERE
                 (
                     (fr.sender_id = ? AND fr.receiver_id = u.id)
                     OR
                     (fr.sender_id = u.id AND fr.receiver_id = ?)
                 )
                 AND fr.status IN ('pending', 'accepted')
         )

         ORDER BY u.id DESC`,
        [
            userId,
            userId,
            userId
        ]
    );

    return rows;
    }
    static async setResetToken(email, token, expires) {
    const [result] = await db.execute(
        `UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE email = ?`,
        [token, expires, email]
    );
    return result;
    }

    static async findByResetToken(token) {
    const [rows] = await db.execute(
        `SELECT id, email, reset_token_expires
         FROM users
         WHERE reset_token = ?`,
        [token]
    );
    return rows[0];
    }

    static async updatePasswordAndClearToken(userId, hashedPassword) {
    const [result] = await db.execute(
        `UPDATE users
         SET password = ?, reset_token = NULL, reset_token_expires = NULL
         WHERE id = ?`,
        [hashedPassword, userId]
    );
    return result;
    }

    static async findByGoogleId(googleId) {
    const [rows] = await db.execute(
        `SELECT
            id AS id,
            name AS name,
            email AS email,
            profile_image AS profile_image,
            google_id AS google_id,
            created_at AS created_at
         FROM users
         WHERE google_id = ?`,
        [googleId]
    );
    return rows[0];
}

    static async createGoogleUser(name, email, googleId, profileImage) {
       const [result] = await db.execute(
        `INSERT INTO users (name, email, google_id, profile_image, password)
         VALUES (?, ?, ?, ?, NULL)`,
        [name, email, googleId, profileImage,null]
    );
    return result;
   }

   
}

module.exports=User;
