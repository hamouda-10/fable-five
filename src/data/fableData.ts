export const TEXTURE_URLS = {
  art1: 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/52662a02-cd65-46d8-b5f9-ae00184f2b1b.png',
  art2: 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/554b4715-6e43-4729-a4ca-0a59aeab6726.png',
  art3: 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/46f28bf3-edb0-41b7-b411-2a91fcfba791.png',
  art4: 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/b836774d-2f32-4bd5-8e04-315742f844d6.png',
} as const;

export const COURSE_IMAGE_PRESETS = {
  rust: '/src/assets/images/course_rust_systems_1795882412861.jpg',
  pythonAi: '/src/assets/images/course_python_ai_agents_1795882411980.jpg',
  devops: '/src/assets/images/course_devops_kubernetes_1795882413675.jpg',
  mobile: '/src/assets/images/course_mobile_react_native_1795882412675.jpg',
  security: '/src/assets/images/course_cybersecurity_pentest_1795882415481.jpg',
  uiMotion: '/src/assets/images/course_ui_motion_design_1795882416669.jpg',
} as const;

// Label order by disc index 0-4: artwork 1, artwork 3, artwork 2, artwork 1, artwork 2
export const DISC_ARTWORK_ORDER = [
  TEXTURE_URLS.art1,
  TEXTURE_URLS.art3,
  TEXTURE_URLS.art2,
  TEXTURE_URLS.art1,
  TEXTURE_URLS.art2,
] as const;

export const HERO_SCATTER_SOURCE =
  'Fable opens five rooms. A collected edition of bedroom recordings, club sessions and unheard pieces, pressed on five compact discs. Foyer, Chamber, Hall, Cellar, Attic. The final two rooms preserve complete, previously unreleased sets. Play in order.';

export const BOOKLET_TABS = {
  Tracks:
    '01 FOYER — Home recordings / 02 CHAMBER — Studio pieces / 03 HALL — Club sessions / 04 CELLAR — Unreleased club set / 05 ATTIC — Unreleased home set',
  Notes:
    'Five Rooms follows Fable from home recordings into the club. Each disc holds a different room; the final two preserve complete, previously unreleased sets.',
  Credits:
    'Music and production / Fable · Collection / Five Rooms · Format / Five compact discs · Bonus material / Two unreleased sets',
} as const;

export type BookletTabKey = keyof typeof BOOKLET_TABS;

export const ROOM_NAMES = ['Foyer', 'Chamber', 'Hall', 'Cellar', 'Attic'] as const;

export interface LessonItem {
  id: string;
  title: string;
  duration: string;
  isFreePreview: boolean;
  summary: string;
  codeSnippet: string;
  language: string;
  expectedOutput: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseItem {
  id: string;
  roomCode: string;
  roomName: string;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  imageFit?: 'cover' | 'artwork';
  priceUsd: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  instructor: string;
  durationHours: number;
  published: boolean;
  lessons: LessonItem[];
  quiz: QuizQuestion[];
}

export interface CryptoAsset {
  symbol: 'USDT' | 'USDC' | 'ETH' | 'BTC' | 'SOL';
  name: string;
  network: string;
  usdRate: number;
  address: string;
  confirmationsRequired: number;
}

export interface CryptoOrder {
  id: string;
  courseId: string;
  courseTitle: string;
  studentEmail: string;
  walletFrom: string;
  amountUsd: number;
  cryptoSymbol: CryptoAsset['symbol'];
  cryptoAmount: string;
  network: string;
  txHash: string;
  status: 'Confirmed' | 'Pending' | 'Refunded';
  createdAt: string;
}

export interface QuizAttempt {
  id: string;
  courseId: string;
  courseTitle: string;
  studentEmail: string;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  completedAt: string;
}

export const CRYPTO_ASSETS: CryptoAsset[] = [
  {
    symbol: 'USDT',
    name: 'Tether USD',
    network: 'TRC-20 (Tron)',
    usdRate: 1,
    address: 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE',
    confirmationsRequired: 3,
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    network: 'Base / Polygon',
    usdRate: 1,
    address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    confirmationsRequired: 3,
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    network: 'Ethereum Mainnet',
    usdRate: 3180,
    address: '0x95222290DD7278Aa3Ddd389Cc1E1d165CC4BAfe5',
    confirmationsRequired: 3,
  },
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    network: 'Bitcoin Native SegWit',
    usdRate: 91400,
    address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    confirmationsRequired: 2,
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    network: 'Solana Mainnet',
    usdRate: 188,
    address: '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
    confirmationsRequired: 3,
  },
];

export const INITIAL_COURSES: CourseItem[] = [
  {
    id: 'room-01-foyer',
    roomCode: 'DISC 01 · FOYER',
    roomName: 'Foyer',
    title: 'TypeScript & Modern Frontend Architecture',
    subtitle: 'Strict types, React 19 patterns, and zero-runtime state systems',
    description:
      'Master production TypeScript from generics and discriminated unions to high-throughput React component composition and clean state machines.',
    imageUrl: TEXTURE_URLS.art1,
    imageFit: 'artwork',
    priceUsd: 49,
    level: 'Beginner',
    instructor: 'Kareem Al-Mansoor',
    durationHours: 9.5,
    published: true,
    lessons: [
      {
        id: 'l-101',
        title: '01. Discriminated Unions for Bulletproof UI State',
        duration: '18 min',
        isFreePreview: true,
        summary:
          'Eliminate impossible loading/error combinations by modeling async requests as exhaustive tagged unions.',
        language: 'typescript',
        codeSnippet: `type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string };

function renderStatus(state: AsyncState<number>): string {
  switch (state.status) {
    case 'idle': return 'Ready to fetch';
    case 'loading': return 'Syncing...';
    case 'success': return \`Loaded \${state.data} records\`;
    case 'error': return \`Failed: \${state.message}\`;
  }
}

console.log(renderStatus({ status: 'success', data: 5 }));`,
        expectedOutput: '> Loaded 5 records',
      },
      {
        id: 'l-102',
        title: '02. Generic Hooks & Custom Selector Memoization',
        duration: '24 min',
        isFreePreview: false,
        summary:
          'Design reusable typed React hooks that subscribe to fine-grained state slices without extra re-renders.',
        language: 'typescript',
        codeSnippet: `function createSelector<S, R>(select: (state: S) => R) {
  let lastState: S | undefined;
  let lastResult: R;
  return (state: S): R => {
    if (state !== lastState) {
      lastState = state;
      lastResult = select(state);
    }
    return lastResult;
  };
}`,
        expectedOutput: '> Selector cache hit ratio: 98.4%',
      },
      {
        id: 'l-103',
        title: '03. Layout Primitives & Accessible Keyboard Contracts',
        duration: '21 min',
        isFreePreview: false,
        summary:
          'Implement roving tabindex, focus traps, and clean CSS Grid systems with zero layout shift.',
        language: 'typescript',
        codeSnippet: `export function clampIndex(next: number, length: number): number {
  return (next + length) % length;
}`,
        expectedOutput: '> Keyboard focus ring verified across 5 tabs',
      },
    ],
    quiz: [
      {
        id: 'q-101',
        prompt: 'What does a discriminated union require on every branch in TypeScript?',
        code: `type Result = { ok: true; value: number } | { ok: false; error: string };`,
        options: [
          'A shared literal discriminant property (such as ok or status)',
          'A class constructor with private fields',
          'At least three optional properties',
          'A runtime JSON schema decorator',
        ],
        correctIndex: 0,
        explanation:
          'TypeScript narrows discriminated unions using a shared literal property (like status or ok) present on every member.',
      },
      {
        id: 'q-102',
        prompt: 'What is the return type of `const fn = <T,>(x: T) => [x] as const;` when called with `fn(42)`?',
        code: `const fn = <T,>(x: T) => [x] as const;\nconst out = fn(42);`,
        options: ['readonly [number]', 'number[]', 'readonly [42]', 'unknown[]'],
        correctIndex: 0,
        explanation:
          'Without a const type parameter, 42 widens to number, and `as const` turns the array into a 1-element readonly tuple.',
      },
      {
        id: 'q-103',
        prompt: 'Which CSS properties avoid triggering layout recalculation during smooth scroll animations?',
        options: [
          'transform and opacity',
          'top and height',
          'margin-left and width',
          'border-width and padding',
        ],
        correctIndex: 0,
        explanation:
          'Animating transform and opacity runs directly on the browser compositor thread without reflow.',
      },
    ],
  },
  {
    id: 'room-02-chamber',
    roomCode: 'DISC 02 · CHAMBER',
    roomName: 'Chamber',
    title: 'Full-Stack Node.js, REST APIs & SQL',
    subtitle: 'Express, PostgreSQL indexing, authentication, and resilient API design',
    description:
      'Build scalable backend services from scratch: parameterized queries, rate limiting, JWT sessions, webhook verification, and zero-downtime migrations.',
    imageUrl: TEXTURE_URLS.art3,
    imageFit: 'artwork',
    priceUsd: 79,
    level: 'Intermediate',
    instructor: 'Nadia Haddad',
    durationHours: 14,
    published: true,
    lessons: [
      {
        id: 'l-201',
        title: '01. Parameterized Queries & SQL Injection Defense',
        duration: '22 min',
        isFreePreview: true,
        summary:
          'Why string interpolation breaks database security and how prepared statements separate SQL syntax from user values.',
        language: 'typescript',
        codeSnippet: `const order = await db.query(
  'SELECT id, amount_usd, status FROM orders WHERE id = $1 AND user_id = $2',
  [orderId, req.user.id]
);`,
        expectedOutput: '> Query plan: Index Scan on orders_pkey (0.31ms)',
      },
      {
        id: 'l-202',
        title: '02. Idempotency Keys for Payment Webhooks',
        duration: '29 min',
        isFreePreview: false,
        summary:
          'Prevent double-crediting accounts when payment gateways retry webhook deliveries across network failures.',
        language: 'typescript',
        codeSnippet: `await db.query(
  'INSERT INTO payments (tx_hash, amount_usd) VALUES ($1, $2) ON CONFLICT (tx_hash) DO NOTHING',
  [txHash, amountUsd]
);`,
        expectedOutput: '> Duplicate webhook safely ignored (200 OK)',
      },
    ],
    quiz: [
      {
        id: 'q-201',
        prompt: 'What is the primary protection against SQL Injection in backend APIs?',
        options: [
          'Parameterized queries / prepared statements',
          'Base64-encoding user input in the browser',
          'Hiding database table names in comments',
          'Using HTTP POST instead of GET',
        ],
        correctIndex: 0,
        explanation:
          'Parameterized queries bind user data strictly as values, never executable SQL grammar.',
      },
      {
        id: 'q-202',
        prompt: 'Which HTTP status code best indicates a valid request that conflicts with an existing unique resource?',
        options: ['409 Conflict', '200 OK', '301 Moved Permanently', '502 Bad Gateway'],
        correctIndex: 0,
        explanation:
          '409 Conflict signals that the request could not be completed due to a resource state conflict such as a duplicate transaction hash.',
      },
    ],
  },
  {
    id: 'room-03-hall',
    roomCode: 'DISC 03 · HALL',
    roomName: 'Hall',
    title: 'Creative WebGL, Three.js & GLSL Shaders',
    subtitle: 'PBR transmission glass, scroll choreography, and 1:1 DOM-to-3D cameras',
    description:
      'Learn how to build interactive 3D landing pages just like Fable: physical transmission materials, PMREM studio environments, Bézier paths, and 60fps particles.',
    imageUrl: TEXTURE_URLS.art2,
    imageFit: 'artwork',
    priceUsd: 99,
    level: 'Advanced',
    instructor: 'Tariq Zayd',
    durationHours: 16,
    published: true,
    lessons: [
      {
        id: 'l-301',
        title: '01. Exact Pixel-to-World Perspective Camera Math',
        duration: '26 min',
        isFreePreview: true,
        summary:
          'Compute camera Z distance from vertical FOV so any 3D mesh aligns to the exact pixel coordinates of a DOM element.',
        language: 'typescript',
        codeSnippet: `const fovDeg = 35;
const fovRad = (fovDeg * Math.PI) / 180;
const cameraZ = window.innerHeight / (2 * Math.tan(fovRad / 2));
camera.position.set(0, 0, cameraZ);`,
        expectedOutput: '> At z=0: 1 Three.js world unit === 1.00 CSS px',
      },
      {
        id: 'l-302',
        title: '02. Polycarbonate Glass & Iridescent Disc Materials',
        duration: '31 min',
        isFreePreview: false,
        summary:
          'Configure MeshPhysicalMaterial transmission, IOR 1.49, iridescence, and PMREM studio softboxes.',
        language: 'typescript',
        codeSnippet: `const caseMaterial = new THREE.MeshPhysicalMaterial({
  transmission: 1,
  ior: 1.49,
  roughness: 0.12,
  clearcoat: 0.9,
  thickness: 0.14,
});`,
        expectedOutput: '> Physical PBR shader compiled (ACES Filmic 1.04)',
      },
    ],
    quiz: [
      {
        id: 'q-301',
        prompt: 'In Three.js, what makes 1 world unit at z = 0 equal exactly 1 CSS pixel?',
        options: [
          'camera.position.z = viewportHeight / (2 * Math.tan(fovRad / 2))',
          'camera.position.z = viewportWidth * fovDeg',
          'camera.fov = window.devicePixelRatio * 90',
          'camera.near = 1000',
        ],
        correctIndex: 0,
        explanation:
          'Using basic trigonometry on the vertical frustum height: height = 2 * z * tan(fov/2).',
      },
      {
        id: 'q-302',
        prompt: 'Why must albedo/color textures in Three.js use `THREE.SRGBColorSpace`?',
        options: [
          'So gamma-encoded PNGs are linearized correctly before PBR lighting math',
          'To double the frame rate on mobile browsers',
          'To disable mipmaps automatically',
          'Because WebGL cannot read alpha channels otherwise',
        ],
        correctIndex: 0,
        explanation:
          'PBR shaders compute light in linear space; marking color maps as SRGBColorSpace prevents washed-out highlights.',
      },
    ],
  },
  {
    id: 'room-04-cellar',
    roomCode: 'DISC 04 · CELLAR',
    roomName: 'Cellar',
    title: 'Smart Contracts, Solidity & Crypto Payments',
    subtitle: 'ERC-20 checkout flows, signature verification, and on-chain settlement',
    description:
      'Architect non-custodial crypto payment rails supporting USDT, USDC, ETH, and BTC confirmations with reentrancy-safe Solidity contracts and audit patterns.',
    imageUrl: TEXTURE_URLS.art4,
    imageFit: 'artwork',
    priceUsd: 119,
    level: 'Advanced',
    instructor: 'Youssef El-Sherif',
    durationHours: 18,
    published: true,
    lessons: [
      {
        id: 'l-401',
        title: '01. Verifying On-Chain Confirmations & Exact Amounts',
        duration: '27 min',
        isFreePreview: true,
        summary:
          'Avoid floating-point precision loss by converting USD course prices into integer token base units (wei / 6-decimal USDC).',
        language: 'typescript',
        codeSnippet: `function usdToUsdcBaseUnits(usd: number): bigint {
  return BigInt(Math.round(usd * 1_000_000));
}

console.log(usdToUsdcBaseUnits(119).toString() + ' micro-USDC');`,
        expectedOutput: '> 119000000 micro-USDC',
      },
      {
        id: 'l-402',
        title: '02. Checks-Effects-Interactions in Solidity Vaults',
        duration: '34 min',
        isFreePreview: false,
        summary:
          'Update internal balances before making external ETH calls to close reentrancy attack vectors permanently.',
        language: 'solidity',
        codeSnippet: `function withdraw() external {
  uint256 amount = balances[msg.sender];
  require(amount > 0, "Empty balance");
  balances[msg.sender] = 0;
  (bool ok, ) = msg.sender.call{value: amount}("");
  require(ok, "Transfer failed");
}`,
        expectedOutput: '> Slither static audit: 0 critical findings',
      },
    ],
    quiz: [
      {
        id: 'q-401',
        prompt: 'Why should token amounts in crypto checkout backends be computed with integers / BigInt rather than IEEE-754 floats?',
        options: [
          'Floating-point rounding errors cause mismatched on-chain transfer amounts',
          'JSON does not support decimal numbers',
          'Smart contracts only accept hexadecimal strings',
          'BigInt reduces gas fees to zero',
        ],
        correctIndex: 0,
        explanation:
          '0.1 + 0.2 !== 0.3 in binary floats; representing wei or micro-USDC as exact integers guarantees bit-exact settlement.',
      },
      {
        id: 'q-402',
        prompt: 'In Solidity, what vulnerability does the Checks-Effects-Interactions pattern prevent?',
        options: ['Reentrancy attacks', 'DNS spoofing', 'CSS injection', 'Memory leaks in React'],
        correctIndex: 0,
        explanation:
          'Zeroing state before an external call prevents a malicious receiver contract from recursively draining funds.',
      },
    ],
  },
  {
    id: 'room-05-attic',
    roomCode: 'DISC 05 · ATTIC',
    roomName: 'Attic',
    title: 'Algorithms, Distributed Systems & Architecture',
    subtitle: 'Graph algorithms, caching topologies, and latency engineering',
    description:
      'Bridge computer science fundamentals with modern architecture: dynamic programming, consistent hashing, LRU caches, and edge rate limiters.',
    imageUrl: TEXTURE_URLS.art1,
    imageFit: 'artwork',
    priceUsd: 149,
    level: 'Advanced',
    instructor: 'Omar Al-Khaled',
    durationHours: 22,
    published: true,
    lessons: [
      {
        id: 'l-501',
        title: '01. LRU Cache in O(1) Time with Map Ordering',
        duration: '25 min',
        isFreePreview: true,
        summary:
          'Use JavaScript Map insertion order to build a constant-time Least Recently Used cache in 20 lines.',
        language: 'typescript',
        codeSnippet: `class LRUCache<K, V> {
  private map = new Map<K, V>();
  constructor(private capacity: number) {}

  get(key: K): V | undefined {
    if (!this.map.has(key)) return undefined;
    const val = this.map.get(key)!;
    this.map.delete(key);
    this.map.set(key, val);
    return val;
  }

  set(key: K, val: V) {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.capacity) {
      const oldest = this.map.keys().next().value!;
      this.map.delete(oldest);
    }
    this.map.set(key, val);
  }
}`,
        expectedOutput: '> 100,000 get/set ops completed in 14.2ms',
      },
      {
        id: 'l-502',
        title: '02. Token Bucket Rate Limiter for High-Traffic APIs',
        duration: '30 min',
        isFreePreview: false,
        summary:
          'Control traffic bursts cleanly while maintaining steady throughput across distributed edge nodes.',
        language: 'typescript',
        codeSnippet: `function refillTokens(tokens: number, elapsedSec: number, rate: number, max: number) {
  return Math.min(max, tokens + elapsedSec * rate);
}`,
        expectedOutput: '> Burst capacity enforced: 60 req/min',
      },
    ],
    quiz: [
      {
        id: 'q-501',
        prompt: 'What is the time complexity of `get` and `set` in a hash-map + doubly-linked-list LRU Cache?',
        options: ['O(1) average time', 'O(n log n)', 'O(n)', 'O(2^n)'],
        correctIndex: 0,
        explanation:
          'Hash lookups take O(1) and moving/evicting a node in a linked list or JS Map takes O(1).',
      },
      {
        id: 'q-502',
        prompt: 'Why is Consistent Hashing preferred over `hash(key) % N` in distributed caches?',
        options: [
          'Adding or removing a server only remaps ~1/N keys instead of almost all keys',
          'It eliminates the need for network sockets',
          'It compresses values automatically by 50%',
          'It guarantees zero hash collisions forever',
        ],
        correctIndex: 0,
        explanation:
          'Modulo hashing invalidates almost the entire cache when N changes; a hash ring minimizes key movement.',
      },
    ],
  },
  // ===========================================================================
  // 6 NEW SPECIALTY COURSES (EACH WITH BESPOKE STUDIO COVER ART)
  // ===========================================================================
  {
    id: 'course-06-rust-systems',
    roomCode: 'EDITION 06 · VAULT',
    roomName: 'Vault',
    title: 'Rust Systems & Memory Engineering',
    subtitle: 'Ownership, lifetimes, zero-cost abstractions, and async Tokio runtimes',
    description:
      'Write fearless, bare-metal speed software without garbage collection pauses. Build lock-free concurrent pipelines, CLI tools, and WebAssembly modules in Rust.',
    imageUrl: COURSE_IMAGE_PRESETS.rust,
    imageFit: 'cover',
    priceUsd: 129,
    level: 'Advanced',
    instructor: 'Henrik Lindqvist',
    durationHours: 19,
    published: true,
    lessons: [
      {
        id: 'l-601',
        title: '01. Ownership, Borrowing & Zero-Copy Slices',
        duration: '24 min',
        isFreePreview: true,
        summary:
          'Understand how Rust enforces memory safety at compile time using immutable and mutable borrow rules.',
        language: 'rust',
        codeSnippet: `fn first_token(input: &str) -> &str {
    match input.find(' ') {
        Some(idx) => &input[..idx],
        None => input,
    }
}

fn main() {
    let line = String::from("fable-five-rooms 2026");
    println!("Token: {}", first_token(&line));
}`,
        expectedOutput: '> Token: fable-five-rooms (0 heap allocations)',
      },
      {
        id: 'l-602',
        title: '02. Async Channels & Backpressure in Tokio',
        duration: '32 min',
        isFreePreview: false,
        summary:
          'Coordinate thousands of concurrent network tasks with bounded mpsc channels and graceful shutdown.',
        language: 'rust',
        codeSnippet: `let (tx, mut rx) = tokio::sync::mpsc::channel::<u64>(256);
tx.send(42).await?;
assert_eq!(rx.recv().await, Some(42));`,
        expectedOutput: '> Throughput: 410,000 msg/sec across 8 worker threads',
      },
    ],
    quiz: [
      {
        id: 'q-601',
        prompt: 'Which borrowing rule does the Rust compiler enforce at any given point in a scope?',
        options: [
          'Either one mutable reference (&mut T) OR any number of immutable references (&T)',
          'Unlimited simultaneous mutable references to the same value',
          'At most two immutable references per thread',
          'Manual free() calls before every return statement',
        ],
        correctIndex: 0,
        explanation:
          'Aliasing XOR mutability prevents data races and dangling pointers completely at compile time.',
      },
      {
        id: 'q-602',
        prompt: 'What happens when a Rust `String` value is assigned to another variable without `.clone()`?',
        options: [
          'Ownership moves to the new variable and the old binding becomes invalid',
          'The heap buffer is deep-copied automatically',
          'A runtime garbage collector increments a reference counter',
          'The compiler converts it into a static string literal',
        ],
        correctIndex: 0,
        explanation:
          'Types that do not implement Copy transfer ownership on assignment to prevent double-free bugs.',
      },
    ],
  },
  {
    id: 'course-07-python-ai',
    roomCode: 'EDITION 07 · PRISM',
    roomName: 'Prism',
    title: 'Python, LLMs & Autonomous AI Agents',
    subtitle: 'Structured tool calling, RAG pipelines, embeddings, and evaluation harnesses',
    description:
      'Architect reliable AI-powered software in Python: deterministic JSON outputs, hybrid vector retrieval, streaming agent loops, and automated eval suites.',
    imageUrl: COURSE_IMAGE_PRESETS.pythonAi,
    imageFit: 'cover',
    priceUsd: 139,
    level: 'Intermediate',
    instructor: 'Dr. Maya Patel',
    durationHours: 17,
    published: true,
    lessons: [
      {
        id: 'l-701',
        title: '01. Cosine Similarity & Vector Chunk Retrieval',
        duration: '21 min',
        isFreePreview: true,
        summary:
          'Compute semantic similarity over normalized document embeddings in pure Python and NumPy.',
        language: 'python',
        codeSnippet: `import math

def cosine_similarity(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    norm = math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b))
    return dot / norm if norm else 0.0

print(round(cosine_similarity([0.8, 0.6], [0.9, 0.44]), 4))`,
        expectedOutput: '> 0.9806 (top semantic match retrieved)',
      },
      {
        id: 'l-702',
        title: '02. Guardrailed Tool-Calling Agent Loop',
        duration: '28 min',
        isFreePreview: false,
        summary:
          'Enforce strict Pydantic schemas, max step limits, and deterministic retry policies in agent workflows.',
        language: 'python',
        codeSnippet: `for step in range(MAX_STEPS):
    decision = model.next_action(context)
    if decision.done:
        break
    context.append(execute_tool(decision.tool, decision.args))`,
        expectedOutput: '> Task resolved in 3 verified tool calls',
      },
    ],
    quiz: [
      {
        id: 'q-701',
        prompt: 'Why is a maximum step limit (`MAX_STEPS`) essential in an autonomous tool-calling agent loop?',
        options: [
          'To prevent infinite retry loops and runaway API token spend',
          'Because Python forbids while loops over 5 iterations',
          'To increase embedding vector dimensions automatically',
          'To disable JSON schema validation',
        ],
        correctIndex: 0,
        explanation:
          'Bounding agent iterations ensures deterministic latency and prevents infinite tool-call loops.',
      },
      {
        id: 'q-702',
        prompt: 'What does hybrid search combine in production RAG systems?',
        options: [
          'Dense vector similarity and lexical keyword matching (e.g. BM25)',
          'HTML minification and CSS grid layout',
          'Symmetric AES keys and RSA certificates',
          'Two identical SQL SELECT * queries',
        ],
        correctIndex: 0,
        explanation:
          'Combining dense semantic vectors with BM25 lexical matching captures both conceptual meaning and exact identifiers.',
      },
    ],
  },
  {
    id: 'course-08-devops-k8s',
    roomCode: 'EDITION 08 · GRID',
    roomName: 'Grid',
    title: 'Docker, Kubernetes & Cloud Infrastructure',
    subtitle: 'Multi-stage builds, zero-downtime rollouts, and observable clusters',
    description:
      'Package and ship resilient microservices globally: hardened distroless containers, Kubernetes deployments, Terraform IaC, and Prometheus alerting.',
    imageUrl: COURSE_IMAGE_PRESETS.devops,
    imageFit: 'cover',
    priceUsd: 109,
    level: 'Intermediate',
    instructor: 'Lucas Weber',
    durationHours: 15,
    published: true,
    lessons: [
      {
        id: 'l-801',
        title: '01. Multi-Stage Minimal Dockerfiles for Production',
        duration: '19 min',
        isFreePreview: true,
        summary:
          'Shrink Node and Go container images by 85% and eliminate build toolchains from the final runtime layer.',
        language: 'dockerfile',
        codeSnippet: `FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci && npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
COPY --from=builder /app/dist ./dist
USER node
CMD ["node", "dist/server.js"]`,
        expectedOutput: '> Image fable-api:1.0 built — 64MB (0 high CVEs)',
      },
      {
        id: 'l-802',
        title: '02. Readiness Probes & Rolling Updates in Kubernetes',
        duration: '27 min',
        isFreePreview: false,
        summary:
          'Guarantee zero dropped requests during deployments using readinessProbes and PodDisruptionBudgets.',
        language: 'yaml',
        codeSnippet: `strategy:
  type: RollingUpdate
  rollingUpdate:
    maxUnavailable: 0
    maxSurge: 1`,
        expectedOutput: '> Rollout complete: 4/4 pods ready, 0 dropped requests',
      },
    ],
    quiz: [
      {
        id: 'q-801',
        prompt: 'What is the main benefit of a multi-stage Docker build?',
        options: [
          'Final production images stay minimal and exclude compilers, dev dependencies, and build secrets',
          'It allows containers to bypass Linux namespaces',
          'It replaces Kubernetes Ingress controllers',
          'It forces every container to run as root',
        ],
        correctIndex: 0,
        explanation:
          'Copying only compiled artifacts into a clean runtime base cuts image size and attack surface dramatically.',
      },
      {
        id: 'q-802',
        prompt: 'What does a Kubernetes `readinessProbe` control?',
        options: [
          'Whether a Pod receives traffic from a Service load balancer',
          'How much disk space a container may allocate',
          'The TLS cipher suite of the container registry',
          'Whether Docker builds use layer caching',
        ],
        correctIndex: 0,
        explanation:
          'Kubernetes removes unready Pods from Service endpoints until the readiness probe passes.',
      },
    ],
  },
  {
    id: 'course-09-react-native',
    roomCode: 'EDITION 09 · FRAME',
    roomName: 'Frame',
    title: 'React Native & Cross-Platform Mobile',
    subtitle: '60fps native gestures, Reanimated worklets, and offline-first sync',
    description:
      'Build fluid iOS and Android apps from one TypeScript codebase with native navigation, gesture-driven animations, encrypted local storage, and store deployment.',
    imageUrl: COURSE_IMAGE_PRESETS.mobile,
    imageFit: 'cover',
    priceUsd: 89,
    level: 'Intermediate',
    instructor: 'Elena Morales',
    durationHours: 13.5,
    published: true,
    lessons: [
      {
        id: 'l-901',
        title: '01. UI-Thread Spring Animations Without JS Bridge Lag',
        duration: '20 min',
        isFreePreview: true,
        summary:
          'Run gesture physics directly on the native UI thread so cards track fingers cleanly at 120Hz.',
        language: 'typescript',
        codeSnippet: `const translateY = useSharedValue(0);

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ translateY: withSpring(translateY.value, { damping: 18 }) }],
}));`,
        expectedOutput: '> UI thread frame budget: 4.1ms (120fps steady)',
      },
      {
        id: 'l-902',
        title: '02. Offline-First Mutation Queue & Conflict Resolution',
        duration: '26 min',
        isFreePreview: false,
        summary:
          'Persist user actions locally and flush idempotent sync batches automatically when connectivity returns.',
        language: 'typescript',
        codeSnippet: `async function flushQueue(queue: Mutation[]) {
  for (const item of queue) {
    await api.post('/sync', item, { headers: { 'Idempotency-Key': item.id } });
  }
}`,
        expectedOutput: '> Synced 6 offline actions seamlessly',
      },
    ],
    quiz: [
      {
        id: 'q-901',
        prompt: 'Why should mobile gesture animations execute on the native UI thread instead of the JS thread?',
        options: [
          'They stay smooth at 60–120fps even when JavaScript is busy rendering or fetching data',
          'JavaScript cannot perform floating-point multiplication',
          'iOS forbids TypeScript inside event listeners',
          'It halves the compiled app binary size',
        ],
        correctIndex: 0,
        explanation:
          'Running animation worklets on the UI thread decouples touch responsiveness from JS thread stalls.',
      },
      {
        id: 'q-902',
        prompt: 'What is the recommended minimum touch target size for mobile accessibility?',
        options: ['44 × 44 pt / px', '16 × 16 px', '20 × 20 px', '10 × 10 px'],
        correctIndex: 0,
        explanation:
          'Apple HIG and WCAG touch guidelines specify at least 44×44 points for comfortable, accurate tapping.',
      },
    ],
  },
  {
    id: 'course-10-cybersecurity',
    roomCode: 'EDITION 10 · CIPHER',
    roomName: 'Cipher',
    title: 'Web Security, Cryptography & Auditing',
    subtitle: 'OWASP defense, Argon2 hashing, CSP hardening, and threat modeling',
    description:
      'Think like a security engineer: defend web apps against XSS, CSRF, SSRF, and timing attacks while applying modern authenticated encryption and zero-trust auth.',
    imageUrl: COURSE_IMAGE_PRESETS.security,
    imageFit: 'cover',
    priceUsd: 129,
    level: 'Advanced',
    instructor: 'Soren Lindholm',
    durationHours: 16.5,
    published: true,
    lessons: [
      {
        id: 'l-1001',
        title: '01. Constant-Time Signature Comparison Against Timing Attacks',
        duration: '23 min',
        isFreePreview: true,
        summary:
          'Why standard `===` string comparison leaks secret HMAC bytes and how `timingSafeEqual` closes the side-channel.',
        language: 'typescript',
        codeSnippet: `import crypto from 'node:crypto';

export function verifyWebhookSignature(payload: string, sigHex: string, secret: string): boolean {
  const expected = crypto.createHmac('sha256', secret).update(payload).digest();
  const received = Buffer.from(sigHex, 'hex');
  if (expected.length !== received.length) return false;
  return crypto.timingSafeEqual(expected, received);
}`,
        expectedOutput: '> HMAC-SHA256 verified in constant time (0.04ms)',
      },
      {
        id: 'l-1002',
        title: '02. Strict Content-Security-Policy & HttpOnly Cookies',
        duration: '25 min',
        isFreePreview: false,
        summary:
          'Lock down script execution origins and protect session tokens from client-side script exfiltration.',
        language: 'typescript',
        codeSnippet: `res.cookie('session', token, {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  maxAge: 1000 * 60 * 60 * 24,
});`,
        expectedOutput: '> Cookie flags verified: HttpOnly; Secure; SameSite=Lax',
      },
    ],
    quiz: [
      {
        id: 'q-1001',
        prompt: 'Why should HMAC webhook signatures be verified with `crypto.timingSafeEqual`?',
        options: [
          'It prevents attackers from deducing valid signature bytes via response-time differences',
          'It automatically decrypts AES-256 payloads',
          'It compresses HTTP headers by 40%',
          'It allows comparing strings of different encodings without hashing',
        ],
        correctIndex: 0,
        explanation:
          'Early-exit string comparison leaks how many leading bytes matched; constant-time comparison eliminates that side channel.',
      },
      {
        id: 'q-1002',
        prompt: 'What does the `HttpOnly` flag on a session cookie prevent?',
        options: [
          'Client-side JavaScript (`document.cookie`) from reading the session token during an XSS attack',
          'The browser from sending cookies over HTTPS',
          'Servers from setting an expiration date',
          'Proxies from forwarding GET requests',
        ],
        correctIndex: 0,
        explanation:
          'HttpOnly blocks JavaScript access to cookies, drastically reducing session theft impact if XSS occurs.',
      },
    ],
  },
  {
    id: 'course-11-ui-motion',
    roomCode: 'EDITION 11 · STUDIO',
    roomName: 'Studio',
    title: 'Creative CSS, Motion & Design Systems',
    subtitle: 'Swiss editorial grids, variable typography, cubic-bezier choreography',
    description:
      'Craft unmistakable digital interfaces: fluid clamp() type scales, variable font axes, hardware-accelerated transitions, dark-mode token architecture, and zero-bloat CSS.',
    imageUrl: COURSE_IMAGE_PRESETS.uiMotion,
    imageFit: 'cover',
    priceUsd: 69,
    level: 'Beginner',
    instructor: 'Clara Novak',
    durationHours: 11,
    published: true,
    lessons: [
      {
        id: 'l-1101',
        title: '01. Fluid Type Scales with CSS clamp() & Variable Axes',
        duration: '17 min',
        isFreePreview: true,
        summary:
          'Scale display headlines proportionally from mobile to ultrawide displays without dozens of brittle media queries.',
        language: 'css',
        codeSnippet: `.display-title {
  font-family: "Bricolage Grotesque", sans-serif;
  font-size: clamp(2.4rem, 6.2vw, 5.4rem);
  line-height: 0.94;
  letter-spacing: -0.04em;
  font-optical-sizing: auto;
}`,
        expectedOutput: '> Fluid headline verified cleanly from 375px to 2560px',
      },
      {
        id: 'l-1102',
        title: '02. Respecting prefers-reduced-motion & Compositor Budgets',
        duration: '20 min',
        isFreePreview: false,
        summary:
          'Keep motion crisp, accessible, and jank-free using custom cubic-bezier curves and graceful static fallbacks.',
        language: 'css',
        codeSnippet: `@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}`,
        expectedOutput: '> Motion accessibility check passed (WCAG 2.2 AA)',
      },
    ],
    quiz: [
      {
        id: 'q-1101',
        prompt: 'What do the three arguments of CSS `clamp(min, preferred, max)` represent?',
        options: [
          'Minimum floor, fluid preferred value, and maximum ceiling',
          'Margin, border, and padding',
          'Hue, saturation, and lightness',
          'Delay, duration, and iteration count',
        ],
        correctIndex: 0,
        explanation:
          'clamp() locks a responsive value between an explicit lower bound and upper bound automatically.',
      },
      {
        id: 'q-1102',
        prompt: 'Why should numerical tables and prices use `font-variant-numeric: tabular-nums`?',
        options: [
          'Every digit occupies identical horizontal width so numbers align cleanly in columns and counters do not jitter',
          'It automatically formats numbers into currency strings',
          'It converts serif fonts into sans-serif',
          'It enables hardware WebGL acceleration',
        ],
        correctIndex: 0,
        explanation:
          'Tabular figures keep columns aligned vertically and prevent layout jumping during animated count-ups or timers.',
      },
    ],
  },
];

export const INITIAL_ORDERS: CryptoOrder[] = [
  {
    id: 'ORD-9401',
    courseId: 'room-03-hall',
    courseTitle: 'Creative WebGL, Three.js & GLSL Shaders',
    studentEmail: 'sami.dev@proton.me',
    walletFrom: '0x4aB9...89e1',
    amountUsd: 99,
    cryptoSymbol: 'USDT',
    cryptoAmount: '99.00',
    network: 'TRC-20 (Tron)',
    txHash: '0x8d4c7f9a21b3e05f8c1d4b92e6a773c0f5e19a88d2c4b6e10a9f3e7b112c9401',
    status: 'Confirmed',
    createdAt: '2026-11-26 14:22 UTC',
  },
  {
    id: 'ORD-9402',
    courseId: 'course-06-rust-systems',
    courseTitle: 'Rust Systems & Memory Engineering',
    studentEmail: 'lina.code@gmail.com',
    walletFrom: '0x91fE...3c20',
    amountUsd: 129,
    cryptoSymbol: 'ETH',
    cryptoAmount: '0.040566',
    network: 'Ethereum Mainnet',
    txHash: '0x3b1f92a0c8d44e11a7f2b90c6e55d4a891c3e20f7a8b1d5e94c0a3f28e7b9402',
    status: 'Confirmed',
    createdAt: '2026-11-27 09:45 UTC',
  },
  {
    id: 'ORD-9403',
    courseId: 'course-07-python-ai',
    courseTitle: 'Python, LLMs & Autonomous AI Agents',
    studentEmail: 'ahmed.sys@outlook.com',
    walletFrom: 'bc1q...9k4p',
    amountUsd: 139,
    cryptoSymbol: 'BTC',
    cryptoAmount: '0.001521',
    network: 'Bitcoin Native SegWit',
    txHash: '0x7e9a11d4f20b8c3e6a14d9f0b2c785e3a41d0f9c8b6e2a5f1d3c7b90e4a19403',
    status: 'Pending',
    createdAt: '2026-11-28 06:15 UTC',
  },
];

export const INITIAL_QUIZ_ATTEMPTS: QuizAttempt[] = [
  {
    id: 'QZ-301',
    courseId: 'room-01-foyer',
    courseTitle: 'TypeScript & Modern Frontend Architecture',
    studentEmail: 'sami.dev@proton.me',
    score: 3,
    total: 3,
    percent: 100,
    passed: true,
    completedAt: '2026-11-26 16:04 UTC',
  },
  {
    id: 'QZ-302',
    courseId: 'course-06-rust-systems',
    courseTitle: 'Rust Systems & Memory Engineering',
    studentEmail: 'lina.code@gmail.com',
    score: 2,
    total: 2,
    percent: 100,
    passed: true,
    completedAt: '2026-11-27 12:18 UTC',
  },
];
