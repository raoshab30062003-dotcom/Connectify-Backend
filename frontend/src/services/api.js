import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3000/api",
});

let authToken = localStorage.getItem("token");

export const setAuthToken = (token) => {
    authToken = token;
    localStorage.setItem("token", token);
};

export const clearAuthToken = () => {
    authToken = null;
    localStorage.removeItem("token");
};

api.interceptors.request.use(
    (config) => {

        if (authToken) {
            config.headers.Authorization = `Bearer ${authToken}`;
        }

        return config;
    },

    (error) => {
        return Promise.reject(error);
    }
);

// =====================================================
// AUTH APIs
// =====================================================

export const signupUser = (name, email, password) => {
    return api.post("/auth/signup", {
        name,
        email,
        password,
    });
};

export const loginUser = (email, password) => {
    return api.post("/auth/login", {
        email,
        password,
    });
};


// Suggestion users
export const getSuggestions = () =>
api.get("/users/suggestions");

// =====================================================
// USER APIs
// =====================================================

export const getProfile = () => {
    return api.get("/users/profile");
};

export const getUserProfile = (userId) => {
    return api.get(`/users/profile/${userId}`);
};

export const updateProfile = (name, profileImage) => {

    const formData = new FormData();

    formData.append("name", name);

    if (profileImage) {
        formData.append("profile_image", profileImage);
    }

    return api.put("/users/profile", formData);
};



export const searchUsers = (search) => {
    return api.get("/users/search", {
        params: {
            search,
        },
    });
};


// Explore Api 
export const getExplorePosts = () => {
    return api.get("/posts/explore");
};


// =====================================================
// FRIEND APIs
// =====================================================

export const sendFriendRequest = (receiverId) => {
    return api.post("/friends/request", {
        receiverId,
    });
};

export const getFriendRequests = () => {
    return api.get("/friends/requests");
};

export const acceptFriendRequest = (requestId) => {
    return api.patch(
        `/friends/request/${requestId}/accept`
    );
};

export const rejectFriendRequest = (requestId) => {
    return api.patch(
        `/friends/request/${requestId}/reject`
    );
};

export const getFriends = () => {
    return api.get("/friends/");
};


// =====================================================
// POST APIs
// =====================================================

export const createPost = (media, caption) => {

    const formData = new FormData();

    formData.append("media", media);
    formData.append("caption", caption);

    return api.post("/posts/", formData);
};

export const getFeed = () => {
    return api.get("/posts/feed");
};

export const deletePost = (postId) => {
    return api.delete(`/posts/${postId}`);
};


export const getUserPosts = (userId) => {
    return api.get(`/posts/user/${userId}`);
};

// =====================================================
// LIKE APIs
// =====================================================

export const likePost = (postId) => {
    return api.post(`/likes/${postId}`);
};

export const unlikePost = (postId) => {
    return api.delete(`/likes/${postId}`);
};


// =====================================================
// COMMENT APIs
// =====================================================

// COMMENTS

export const createComment = (
    postId,
    comment,
    parentCommentId = null
) => {
    return api.post(`/comments/${postId}`, {
        comment,
        parentCommentId,
    });
};

export const getComments = (postId) => {
    return api.get(`/comments/${postId}`);
};

export const deleteComment = (commentId) => {
    return api.delete(`/comments/${commentId}`);
};


// =====================================================
// NOTIFICATION APIs
// =====================================================

export const getNotifications = () => {
    return api.get("/notifications/");
};

export const getUnreadNotificationCount = () => {
    return api.get("/notifications/unread-count");
};

export const markNotificationAsRead = (notificationId) => {
    return api.patch(
        `/notifications/${notificationId}/read`
    );
};

export const deleteNotification = (notificationId) => {
    return api.delete(
        `/notifications/${notificationId}`
    );
};

export const getFeedPosts = () =>
    api.get("/posts/feed");


// =====================================================
// STORY APIs
// =====================================================

export const createStory = (media) => {
    const formData = new FormData();

    formData.append("media", media);

    return api.post("/stories/", formData);
};

export const getStories = () => {
    return api.get("/stories/");
};

export const viewStory = (storyId) => {
    return api.post(`/stories/${storyId}/view`);
};

export const getStoryViewers = (storyId) => {
    return api.get(`/stories/${storyId}/viewers`);
};

export const deleteStory = (storyId) =>
    api.delete(`/stories/${storyId}`);

// =============
export const followUser = (userId) => {
    return api.post(`/users/${userId}/follow`);
};

export const unfollowUser = (userId) => {
    return api.delete(`/users/${userId}/follow`);
};

export const getFollowStatus = (userId) => {
    return api.get(`/users/${userId}/follow-status`);
};

export const getFollowersCount = (userId) => {
    return api.get(`/users/${userId}/followers-count`);
};

export const getFollowingCount = (userId) => {
    return api.get(`/users/${userId}/following-count`);
};




export default api;