// Global post store - shared state so posts persist across page changes
let postStore: Post[] = [];

export interface Post {
  id: string;
  authorId: string;
  author: {
    name: string;
    handle: string;
    avatarColor: string;
  };
  content: string;
  timestamp: string;
  createdAt: Date;
  metrics: {
    replies: number;
    reposts: number;
    likes: number;
    views: number;
  };
  likedBy: string[];
  repostedBy: string[];
  bookmarkedBy: string[];
  replyToId?: string;
  quotePostId?: string;
}

const avatarGradients = [
  'from-primary/60 to-primary/20',
  'from-purple-400/60 to-purple-400/20',
  'from-green-400/60 to-green-400/20',
  'from-yellow-400/60 to-yellow-400/20',
  'from-indigo-400/60 to-indigo-400/20',
  'from-rose-400/60 to-rose-400/20',
  'from-cyan-400/60 to-cyan-400/20',
  'from-orange-400/60 to-orange-400/20',
];

const seedAuthors = [
  { id: 'seed_1', name: 'Sarah Chen', handle: '@sarahdev' },
  { id: 'seed_2', name: 'Alex Rizwan', handle: '@alexr' },
  { id: 'seed_3', name: 'Priya Sharma', handle: '@priya_codes' },
  { id: 'seed_4', name: 'James O\'Brien', handle: '@jamesobr' },
  { id: 'seed_5', name: 'TechCrunch', handle: '@techcrunch' },
  { id: 'seed_6', name: 'Luca Moretti', handle: '@lucadev' },
];

const seedContents = [
  "AI is not going to replace developers. AI-assisted developers are going to replace developers who don't use AI.",
  "Hot take: The best code is the code you don't write. Every line is a liability. Simplicity wins every time.",
  "Just finished reading 'Designing Data-Intensive Applications'. If you work in backend, this book is mandatory.",
  "Real-time WebSocket notifications in under 50ms. When someone likes your post, you know instantly.",
  "The difference between a junior and senior dev isn't knowledge — it's knowing what NOT to build.",
  "BREAKING: AI startup raises $500M in Series D, valued at $8B. The race for AGI accelerates.",
  "Our Feed Ranking v2 algorithm uses time decay + engagement scoring + user interest graphs.",
  "Day 147 of building in public. Today we shipped search powered by Elasticsearch.",
  "Unpopular opinion: PostgreSQL is the only database you need for 90% of startups.",
  "Coffee: 5 cups. Bugs fixed: 12. Features shipped: 3. Sleep: undefined.",
];

function hoursAgo(h: number): Date {
  const d = new Date();
  d.setHours(d.getHours() - h);
  return d;
}

function formatTimestamp(date: Date): string {
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  return `${Math.floor(days / 7)}w`;
}

function initializeSeedPosts(): Post[] {
  return seedContents.map((content, i) => {
    const author = seedAuthors[i % seedAuthors.length];
    const hoursBack = [1, 3, 5, 8, 12, 18, 24, 36, 48, 72][i % 10];
    const createdAt = hoursAgo(hoursBack);
    return {
      id: `seed_post_${i}`,
      authorId: author.id,
      author: {
        name: author.name,
        handle: author.handle,
        avatarColor: avatarGradients[(i + 1) % avatarGradients.length],
      },
      content,
      timestamp: formatTimestamp(createdAt),
      createdAt,
      metrics: {
        replies: Math.floor(Math.random() * 150) + 5,
        reposts: Math.floor(Math.random() * 400) + 10,
        likes: Math.floor(Math.random() * 1800) + 20,
        views: Math.floor(Math.random() * 45000) + 1000,
      },
      likedBy: [],
      repostedBy: [],
      bookmarkedBy: [],
    };
  });
}

// Helper to save to localStorage
function saveToLocalStorage(posts: Post[]) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('bulletin_post_store', JSON.stringify(posts));
  }
}

// Helper to load from localStorage
function loadFromLocalStorage(): Post[] {
  if (typeof window !== 'undefined') {
    const data = localStorage.getItem('bulletin_post_store');
    if (data) {
      try {
        const parsed = JSON.parse(data);
        return parsed.map((p: any) => ({
          ...p,
          createdAt: new Date(p.createdAt)
        }));
      } catch (e) {
        console.error('Failed to parse bulletin_post_store:', e);
      }
    }
  }
  return [];
}

// Initialize once
if (postStore.length === 0) {
  const localData = loadFromLocalStorage();
  if (localData.length > 0) {
    postStore = localData;
  } else {
    postStore = initializeSeedPosts();
    saveToLocalStorage(postStore);
  }
}

export function getAllPosts(): Post[] {
  return [...postStore].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function getPostsByAuthor(authorId: string): Post[] {
  return postStore
    .filter(p => p.authorId === authorId)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function getLikedPostsByUser(userId: string): Post[] {
  return postStore
    .filter(p => p.likedBy.includes(userId))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function getBookmarkedPostsByUser(userId: string): Post[] {
  return postStore
    .filter(p => p.bookmarkedBy && p.bookmarkedBy.includes(userId))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export function addPost(post: Post): void {
  postStore = [post, ...postStore];
  saveToLocalStorage(postStore);
}

export function toggleLike(postId: string, userId: string): boolean {
  const post = postStore.find(p => p.id === postId);
  if (!post) return false;
  const idx = post.likedBy.indexOf(userId);
  let liked = false;
  if (idx === -1) {
    post.likedBy.push(userId);
    post.metrics.likes++;
    liked = true;
  } else {
    post.likedBy.splice(idx, 1);
    post.metrics.likes--;
    liked = false;
  }
  saveToLocalStorage(postStore);
  return liked;
}

export function toggleRepost(postId: string, userId: string): boolean {
  const post = postStore.find(p => p.id === postId);
  if (!post) return false;
  const idx = post.repostedBy.indexOf(userId);
  let reposted = false;
  if (idx === -1) {
    post.repostedBy.push(userId);
    post.metrics.reposts++;
    reposted = true;
  } else {
    post.repostedBy.splice(idx, 1);
    post.metrics.reposts--;
    reposted = false;
  }
  saveToLocalStorage(postStore);
  return reposted;
}

export function toggleBookmark(postId: string, userId: string): boolean {
  const post = postStore.find(p => p.id === postId);
  if (!post) return false;
  if (!post.bookmarkedBy) post.bookmarkedBy = [];
  const idx = post.bookmarkedBy.indexOf(userId);
  let bookmarked = false;
  if (idx === -1) {
    post.bookmarkedBy.push(userId);
    bookmarked = true;
  } else {
    post.bookmarkedBy.splice(idx, 1);
    bookmarked = false;
  }
  saveToLocalStorage(postStore);
  return bookmarked;
}
