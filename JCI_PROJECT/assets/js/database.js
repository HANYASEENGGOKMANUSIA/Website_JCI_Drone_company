/* 
  LOCAL STORAGE
 */

const initialUsers = [
    { username: "admin", password: "123", role: "admin" },
    { username: "babu", password: "123", role: "member" },
    { username: "Manusia", password: "abc", role: "member" }
];

// DATA FORUM BARU (Dengan Comments & LikedBy)
const initialPosts = [
    {
        id: 1,
        username: "@JCI_Official",
        title: "Update v2.0 Released",
        content: "We fixed the GPS bug in this version. Update now via App Store.",
        category: "General",
        date: "5h ago",
        views: 5000,
        shares: 50,
        likedBy: ["user1", "Manusia"], 
        comments: [
            { username: "@PilotOne", text: "Finally! The GPS works great now.", date: "4h ago" },
            { username: "@RacerX", text: "Downloading it right now.", date: "1h ago" }
        ]
    },
    {
        id: 2,
        username: "@PilotOne",
        title: "Night Mode Settings?",
        content: "Anyone knows the best ISO for night shots with SkyVision X7?",
        category: "Photography",
        date: "2h ago",
        views: 1200,
        shares: 12,
        likedBy: [],
        comments: []
    }
];

const initialProducts = [
    { id: 1, name: "SkyVision X7", desc: "Flagship model for pros.", img: "assets/images/banner.jpg" },
    { id: 2, name: "Drone Brushless S1S", desc: "Portable Night vision for photography.", img: "assets/images/product3.jpg" },
    { id: 3, name: "F22 S3 XR SC", desc: "High-speed racing drone.", img: "assets/images/product2.jpg" },
    { id: 4, name: "479-1 RC Plane Foam Kids Drone", desc: "Specialize in Kids Toys", img: "assets/images/product1.jpg" },
    { id: 5, name: "MACCOO Smart Drone E88/E99", desc: "Compact travel companion with GPS.", img: "assets/images/product4.jpg" },
    { id: 6, name: "Drone R204", desc: "Record using wifi and 6K camera", img: "assets/images/product5.jpg" }
];

function initDatabase() {
    if (!localStorage.getItem('users')) localStorage.setItem('users', JSON.stringify(initialUsers));
    

    const posts = JSON.parse(localStorage.getItem('forumPosts'));
    if (!posts || (posts.length > 0 && !posts[0].likedBy)) {
        localStorage.setItem('forumPosts', JSON.stringify(initialPosts));
        console.log("Database: Forum Structure Updated (Likes & Comments).");
    }

    if (!localStorage.getItem('products')) localStorage.setItem('products', JSON.stringify(initialProducts));
}

initDatabase();