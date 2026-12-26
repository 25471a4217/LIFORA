export function parseYouTubeEmbed(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { embedable: false, type: 'unknown', embedUrl: null, watchUrl: rawUrl || '' };
  }
  const url = rawUrl.trim();
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, '');
    const listId = parsed.searchParams.get('list');
    const vParam = parsed.searchParams.get('v');

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname.startsWith('/@') || parsed.pathname.startsWith('/channel/') || parsed.pathname.startsWith('/c/')) {
        return { embedable: false, type: 'channel', embedUrl: null, watchUrl: url };
      }
      if (listId && parsed.pathname.includes('/playlist')) {
        return {
          embedable: true,
          type: 'playlist',
          id: listId,
          embedUrl: `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}`,
          watchUrl: url,
        };
      }
      if (parsed.pathname.startsWith('/live/')) {
        const videoId = parsed.pathname.split('/live/')[1].split('/')[0];
        return {
          embedable: true,
          type: 'live',
          id: videoId,
          embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`,
          watchUrl: url,
        };
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return { embedable: true, type: 'video', id: parsed.pathname.split('/embed/')[1], embedUrl: url, watchUrl: url };
      }
      if (vParam) {
        const embedUrl = listId
          ? `https://www.youtube.com/embed/${encodeURIComponent(vParam)}?list=${encodeURIComponent(listId)}`
          : `https://www.youtube.com/embed/${encodeURIComponent(vParam)}`;
        return { embedable: true, type: listId ? 'playlist' : 'video', id: vParam, embedUrl, watchUrl: url };
      }
    }

    if (host === 'youtu.be') {
      const videoId = parsed.pathname.replace(/^\//, '').split('/')[0];
      if (videoId) {
        const embedUrl = listId
          ? `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?list=${encodeURIComponent(listId)}`
          : `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`;
        return { embedable: true, type: 'video', id: videoId, embedUrl, watchUrl: url };
      }
    }
  } catch {
    return { embedable: false, type: 'invalid', embedUrl: null, watchUrl: url };
  }
  return { embedable: false, type: 'external', embedUrl: null, watchUrl: url };
}

function makeVideo(catId, idx, title, url, level) {
  const info = parseYouTubeEmbed(url);
  return {
    id: `vid-${catId}-${idx}`,
    categoryId: catId,
    title,
    url,
    kind: info.type,
    level,
    embedable: info.embedable,
  };
}

export const DEFAULT_LEARNING_CATEGORIES = [
  {
    id: 'cat-1',
    order: 1,
    name: 'Executive Leadership',
    icon: '🧭',
    group: 'Career Skills',
    level: 'Advanced',
    featured: false,
    description: 'Strategic decision-making, team leadership, and executive communication skills.',
    skills: ['Leadership', 'Strategy', 'Management'],
    videos: [
      makeVideo('cat-1', 1, 'Executive Leadership Playlist', 'https://youtube.com/playlist?list=PLoS8LXzD8_syNVAP_iVGzm5jciteREtkz', 'Advanced'),
    ],
  },
  {
    id: 'cat-2',
    order: 2,
    name: 'High Productivity and Habits',
    icon: '⚡',
    group: 'Career Skills',
    level: 'Beginner',
    featured: false,
    description: 'Habit loops, deep work systems, and time management frameworks. Links can be added by an admin.',
    skills: ['Productivity', 'Habits', 'Time Management'],
    videos: [],
  },
  {
    id: 'cat-3',
    order: 3,
    name: 'Public Speaking and Keynotes',
    icon: '🎤',
    group: 'Career Skills',
    level: 'Beginner',
    featured: false,
    description: 'Deliver memorable talks, structure presentations, and speak with confidence.',
    skills: ['Public Speaking', 'Presentations', 'Storytelling'],
    videos: [
      makeVideo('cat-3', 1, 'Public Speaking Playlist', 'https://youtube.com/playlist?list=PLLy_2iUCG87Dz7sxcJrCV2xbjw-x46g7w', 'Beginner'),
      makeVideo('cat-3', 2, 'Keynote Speaking Session', 'https://youtu.be/6p5twF2kW10', 'Intermediate'),
    ],
  },
  {
    id: 'cat-4',
    order: 4,
    name: 'Digital Growth Marketing',
    icon: '📣',
    group: 'Career Skills',
    level: 'Intermediate',
    featured: false,
    description: 'SEO, paid acquisition, analytics, and growth loops for modern digital brands.',
    skills: ['Marketing', 'Growth', 'Analytics'],
    videos: [
      makeVideo('cat-4', 1, 'Digital Growth Marketing Playlist', 'https://youtube.com/playlist?list=PL9ooVrP1hQOH-nMMFeSG-DFwyATtUg4YA', 'Intermediate'),
    ],
  },
  {
    id: 'cat-5',
    order: 5,
    name: 'Product Management',
    icon: '🧩',
    group: 'Career Skills',
    level: 'Intermediate',
    featured: false,
    description: 'Product discovery, roadmapping, prioritization, and cross-functional execution.',
    skills: ['Product', 'Roadmaps', 'Discovery'],
    videos: [
      makeVideo('cat-5', 1, 'Product Management Playlist', 'https://youtube.com/playlist?list=PLmkYe7soBKTwhvtJrs439pLsMyfE4CGDG', 'Intermediate'),
      makeVideo('cat-5', 2, 'Product Management Live Session', 'https://www.youtube.com/live/wZwByQTksxQ', 'Intermediate'),
    ],
  },
  {
    id: 'cat-6',
    order: 6,
    name: 'NLP and Language Models',
    icon: '🗣️',
    group: 'Technology',
    level: 'Intermediate',
    featured: true,
    description: 'Tokenization, embeddings, transformers, and natural language understanding pipelines.',
    skills: ['NLP', 'Transformers', 'Python'],
    videos: [
      makeVideo('cat-6', 1, 'NLP Tutorial Playlist', 'https://youtube.com/playlist?list=PLeo1K3hjS3uuvuAXhYjV2lMEShq2UYSwX', 'Intermediate'),
      makeVideo('cat-6', 2, 'Language Models Playlist', 'https://youtube.com/playlist?list=PLp6ek2hDcoNDDRINFiWGDlPKUwW-g1Hjk', 'Advanced'),
    ],
  },
  {
    id: 'cat-7',
    order: 7,
    name: 'Deep Learning and Computer Vision',
    icon: '👁️',
    group: 'Technology',
    level: 'Advanced',
    featured: false,
    description: 'CNNs, object detection, segmentation, and modern neural vision models. Links can be added by an admin.',
    skills: ['Deep Learning', 'Computer Vision', 'PyTorch'],
    videos: [],
  },
  {
    id: 'cat-8',
    order: 8,
    name: 'Ethical Hacking and Penetration Testing',
    icon: '🕵️',
    group: 'Technology',
    level: 'Intermediate',
    featured: false,
    description: 'Authorized reconnaissance, web app vulnerability testing, and defensive hardening.',
    skills: ['Pentesting', 'Security', 'Networking'],
    videos: [
      makeVideo('cat-8', 1, 'Ethical Hacking Session 1', 'https://youtu.be/7J0t7q8YpUk', 'Intermediate'),
      makeVideo('cat-8', 2, 'Penetration Testing Session 2', 'https://youtu.be/wNA4CLG-OSM', 'Intermediate'),
    ],
  },
  {
    id: 'cat-9',
    order: 9,
    name: 'Game Development – Unity and Unreal',
    icon: '🎮',
    group: 'Technology',
    level: 'Intermediate',
    featured: false,
    description: 'Real-time 2D/3D engines, gameplay physics, shaders, and interactive world building.',
    skills: ['Unity', 'Unreal Engine', 'C#'],
    videos: [
      makeVideo('cat-9', 1, 'Game Development Playlist 1', 'https://youtube.com/playlist?list=PLBh8phtAyHPUY9fqgs1w6aHJALJ3_fMSc', 'Beginner'),
      makeVideo('cat-9', 2, 'Unity & Unreal Playlist 2', 'https://youtube.com/playlist?list=PL7wEXyHdD1Gu2B4PFXoscI_YZe-OkH4zy', 'Intermediate'),
      makeVideo('cat-9', 3, 'Game Dev Playlist 3', 'https://youtube.com/playlist?list=PLtqdP9A6Ravav78rnZouu-NDtU2m4NU2v', 'Advanced'),
    ],
  },
  {
    id: 'cat-10',
    order: 10,
    name: 'AR/VR and Spatial Computing',
    icon: '🥽',
    group: 'Technology',
    level: 'Advanced',
    featured: false,
    description: 'Extended reality interaction design, spatial tracking, and immersive apps.',
    skills: ['AR', 'VR', 'Spatial Computing'],
    videos: [
      makeVideo('cat-10', 1, 'AR/VR & Spatial Computing Playlist 1', 'https://youtube.com/playlist?list=PLj9EMv4WPz2zNd1UAYZQd6uqD2bJ6D3uf', 'Intermediate'),
      makeVideo('cat-10', 2, 'AR/VR Development Playlist 2', 'https://youtube.com/playlist?list=PLjODKV8YBFHYA70y_Mrw1Sk2LErTjogpq', 'Advanced'),
    ],
  },
  {
    id: 'cat-11',
    order: 11,
    name: 'Robotics and Automation',
    icon: '🤖',
    group: 'Technology',
    level: 'Advanced',
    featured: false,
    description: 'Kinematics, sensors, control loops, and industrial automation foundations.',
    skills: ['Robotics', 'Control Systems', 'Automation'],
    videos: [
      makeVideo('cat-11', 1, 'Robotics and Automation Playlist', 'https://youtube.com/playlist?list=PLXDsvE7qtfNdt9oYEhJ_LMXDUGu6bH-L6', 'Advanced'),
    ],
  },
  {
    id: 'cat-12',
    order: 12,
    name: 'Embedded Systems and IoT',
    icon: '🔌',
    group: 'Technology',
    level: 'Intermediate',
    featured: false,
    description: 'Microcontrollers, firmware architecture, sensor protocols, and connected devices.',
    skills: ['Embedded C', 'IoT', 'Hardware'],
    videos: [
      makeVideo('cat-12', 1, 'Embedded Systems & IoT Playlist 1', 'https://youtube.com/playlist?list=PLOUHOQsIOpREfcqKbYClR8mTBNCIAm7JK', 'Intermediate'),
      makeVideo('cat-12', 2, 'Embedded Systems Playlist 2', 'https://youtube.com/playlist?list=PLbMVPNscUopSPNtFj8fPR9AVFAKfd-8bR', 'Advanced'),
    ],
  },
  {
    id: 'cat-13',
    order: 13,
    name: 'Data Engineering',
    icon: '🏗️',
    group: 'Technology',
    level: 'Intermediate',
    featured: false,
    description: 'ETL/ELT pipelines, data lakes, streaming architectures, and workflow orchestration.',
    skills: ['ETL', 'SQL', 'Pipelines'],
    videos: [
      makeVideo('cat-13', 1, 'Data Engineering Playlist', 'https://youtube.com/playlist?list=PL_CkpxkuPiT9aSqaE7fTNJH5W2X0Ow8qf', 'Intermediate'),
      makeVideo('cat-13', 2, 'Data Engineering Live Session', 'https://www.youtube.com/live/OoHPhLV43gg', 'Intermediate'),
    ],
  },
  {
    id: 'cat-14',
    order: 14,
    name: 'API Design and GraphQL',
    icon: '🔗',
    group: 'Technology',
    level: 'Intermediate',
    featured: false,
    description: 'RESTful conventions, GraphQL schemas, resolvers, pagination, and API security.',
    skills: ['REST', 'GraphQL', 'API Design'],
    videos: [
      makeVideo('cat-14', 1, 'API Design & GraphQL Overview', 'https://youtu.be/gXl_kcat_SU', 'Intermediate'),
      makeVideo('cat-14', 2, 'GraphQL Complete Playlist', 'https://youtube.com/playlist?list=PLpPqplz6dKxXICtNgHY1tiCPau_AwWAJU', 'Intermediate'),
    ],
  },
  {
    id: 'cat-15',
    order: 15,
    name: 'Database Engineering',
    icon: '🗄️',
    group: 'Technology',
    level: 'Intermediate',
    featured: false,
    description: 'Indexing, transactions, replication, query tuning, and storage engines.',
    skills: ['SQL', 'PostgreSQL', 'Indexing'],
    videos: [
      makeVideo('cat-15', 1, 'Database Engineering Playlist', 'https://youtube.com/playlist?list=PLQnljOFTspQXjD0HOzN7P2tgzu7scWpl2', 'Intermediate'),
    ],
  },
  {
    id: 'cat-16',
    order: 16,
    name: 'System Architecture',
    icon: '🏛️',
    group: 'Technology',
    level: 'Advanced',
    featured: false,
    description: 'Trade-offs, scalability, fault tolerance, distributed systems, and architecture styles.',
    skills: ['System Design', 'Scalability', 'Architecture'],
    videos: [
      makeVideo('cat-16', 1, 'System Architecture Deep Dive', 'https://youtu.be/ScbSrUSbumo', 'Advanced'),
    ],
  },
  {
    id: 'cat-17',
    order: 17,
    name: 'Backend and Microservices',
    icon: '⚙️',
    group: 'Technology',
    level: 'Intermediate',
    featured: false,
    description: 'Service decomposition, API gateways, async messaging, and resilient server design.',
    skills: ['Node.js', 'Microservices', 'APIs'],
    videos: [
      makeVideo('cat-17', 1, 'Backend & Microservices Playlist 1', 'https://youtube.com/playlist?list=PLJ1h6eL3ylBo', 'Intermediate'),
      makeVideo('cat-17', 2, 'Microservices Architecture Playlist 2', 'https://youtube.com/playlist?list=PLXXI5Oe3aCLn0VnQplrXfMKd2ApvQ6LQq', 'Advanced'),
    ],
  },
  {
    id: 'cat-18',
    order: 18,
    name: 'Frontend and React.js',
    icon: '⚛️',
    group: 'Technology',
    level: 'Beginner',
    featured: true,
    description: 'Component design, hooks, state management, routing, and modern UI engineering.',
    skills: ['React', 'JavaScript', 'CSS'],
    videos: [
      makeVideo('cat-18', 1, 'Frontend & React.js Playlist 1', 'https://youtube.com/playlist?list=PLh6Yk2rpZu2J2Mcp2fBhslwhPWe7WjEET', 'Beginner'),
      makeVideo('cat-18', 2, 'React.js Mastery Playlist 2', 'https://youtube.com/playlist?list=PLD7HLs2NCdoVkRBgtE5lfVBrbc8lO-GCi', 'Intermediate'),
    ],
  },
  {
    id: 'cat-19',
    order: 19,
    name: 'Generative AI and RAG',
    icon: '✨',
    group: 'Technology',
    level: 'Intermediate',
    featured: true,
    description: 'Vector search, retrieval-augmented generation, grounding, and evaluation loops.',
    skills: ['GenAI', 'RAG', 'Embeddings'],
    videos: [
      makeVideo('cat-19', 1, 'Generative AI & RAG Playlist 1', 'https://youtube.com/playlist?list=PLaldQ9PzZd9oXR4PMGR4pr_DX4wFHkFwR', 'Intermediate'),
      makeVideo('cat-19', 2, 'RAG Systems Playlist 2', 'https://youtube.com/playlist?list=PLNIQLFWpQMRUMjxfe8o6g3uzJ6LH_VotY', 'Advanced'),
    ],
  },
  {
    id: 'cat-20',
    order: 20,
    name: 'LLM and Agentic AI',
    icon: '🧠',
    group: 'Technology',
    level: 'Advanced',
    featured: true,
    description: 'Tool calling, multi-step planning, autonomous workflows, and production AI agents.',
    skills: ['LLMs', 'AI Agents', 'Orchestration'],
    videos: [
      makeVideo('cat-20', 1, 'LLM & Agentic AI Playlist', 'https://youtube.com/playlist?list=PLqGkIjcOyrGnjyBHl4GE2S9kX47X96FH-', 'Advanced'),
      makeVideo('cat-20', 2, 'Agentic AI Deep Dive', 'https://youtu.be/J6VhIH2y60g', 'Advanced'),
    ],
  },
  {
    id: 'cat-21',
    order: 21,
    name: 'Communication and Pitching',
    icon: '💬',
    group: 'Career Skills',
    level: 'Beginner',
    featured: false,
    description: 'Persuasive pitching, active listening, clarity, and executive negotiation.',
    skills: ['Communication', 'Pitching', 'Negotiation'],
    videos: [
      makeVideo('cat-21', 1, 'Communication & Pitching Playlist 1', 'https://youtube.com/playlist?list=PLOaeOd121eBEEWP14TYgSnFsvaTIjPD22', 'Beginner'),
      makeVideo('cat-21', 2, 'Pitching Mastery Playlist 2', 'https://youtube.com/playlist?list=PLv9O1ieIsEgfbNVwPqWxlZq_JtKmnsubv', 'Intermediate'),
    ],
  },
  {
    id: 'cat-22',
    order: 22,
    name: 'Personal Growth',
    icon: '🌱',
    group: 'Career Skills',
    level: 'Beginner',
    featured: false,
    description: 'Mindset, self-awareness, resilience, and continuous self-improvement.',
    skills: ['Mindset', 'Growth', 'Consistency'],
    videos: [
      makeVideo('cat-22', 1, 'Personal Growth Playlist', 'https://youtube.com/playlist?list=PLB5ECDeclpYqT2bl7RCVCpHdd4AE1aug9', 'Beginner'),
    ],
  },
  {
    id: 'cat-23',
    order: 23,
    name: 'Startup and Business',
    icon: '🚀',
    group: 'Career Skills',
    level: 'Intermediate',
    featured: false,
    description: 'Validation, lean MVPs, unit economics, fundraising, and business strategy.',
    skills: ['Startups', 'Strategy', 'Business'],
    videos: [
      makeVideo('cat-23', 1, 'Startup & Business Playlist 1', 'https://youtube.com/playlist?list=PL6SNr96vmbNRQVHkh-qObJLpGkCrDl8Jg', 'Beginner'),
      makeVideo('cat-23', 2, 'Business Foundations Playlist 2', 'https://youtube.com/playlist?list=PLOzRYVm0a65fnUjrixHsDhYRaJj1K_xqB', 'Intermediate'),
      makeVideo('cat-23', 3, 'Entrepreneurship Crash Course', 'https://youtube.com/playlist?list=PL8dPuuaLjXtNamNKW5qlS-nKgA0on7Qze', 'Beginner'),
    ],
  },
  {
    id: 'cat-24',
    order: 24,
    name: 'Finance and Investment',
    icon: '💰',
    group: 'Career Skills',
    level: 'Beginner',
    featured: false,
    description: 'Personal finance, valuation basics, compounding, and long-term investing.',
    skills: ['Finance', 'Investing', 'Valuation'],
    videos: [
      makeVideo('cat-24', 1, 'Finance & Investment Playlist', 'https://youtube.com/playlist?list=PLL_HdjmTEHWuikljloW0Myz82FxkirDl-', 'Beginner'),
    ],
  },
  {
    id: 'cat-25',
    order: 25,
    name: 'Fitness and Health',
    icon: '🏃',
    group: 'Career Skills',
    level: 'Beginner',
    featured: false,
    description: 'Energy management, exercise fundamentals, mobility, and sustainable nutrition.',
    skills: ['Fitness', 'Health', 'Wellness'],
    videos: [
      makeVideo('cat-25', 1, 'Fitness and Health Guide', 'https://youtu.be/pZX8ikmWvEU', 'Beginner'),
    ],
  },
  {
    id: 'cat-26',
    order: 26,
    name: 'Competitive Exams',
    icon: '📚',
    group: 'Career Skills',
    level: 'Intermediate',
    featured: false,
    description: 'Quantitative aptitude, polity, reasoning, and disciplined exam strategies.',
    skills: ['Aptitude', 'Reasoning', 'Exam Prep'],
    videos: [
      makeVideo('cat-26', 1, 'Competitive Exam Strategy', 'https://youtu.be/zLoIwEImJaI', 'Beginner'),
      makeVideo('cat-26', 2, 'Core Concepts Playlist', 'https://youtube.com/playlist?list=PLBlnK6fEyqRhMP7gwIe2j0hb1PCvYn0RI', 'Intermediate'),
    ],
  },
  {
    id: 'cat-27',
    order: 27,
    name: 'Cloud and DevOps',
    icon: '☁️',
    group: 'Technology',
    level: 'Intermediate',
    featured: false,
    description: 'CI/CD pipelines, containers, cloud infrastructure, and observability practices.',
    skills: ['Cloud', 'Docker', 'DevOps'],
    videos: [
      makeVideo('cat-27', 1, 'Cloud & DevOps Playlist', 'https://youtube.com/playlist?list=PLxCzCOWd7aiHRHVUtR-O52MsrdUSrzuy4', 'Intermediate'),
      makeVideo('cat-27', 2, 'DevOps Fundamentals Session', 'https://youtu.be/saWZQr0RMpw', 'Beginner'),
    ],
  },
  {
    id: 'cat-28',
    order: 28,
    name: 'Data Science',
    icon: '📊',
    group: 'Technology',
    level: 'Intermediate',
    featured: false,
    description: 'Statistics, feature engineering, predictive modeling, and data storytelling.',
    skills: ['Statistics', 'Python', 'Modeling'],
    videos: [
      makeVideo('cat-28', 1, 'Data Science Live Session', 'https://www.youtube.com/live/xPh5ihBWang', 'Intermediate'),
    ],
  },
  {
    id: 'cat-29',
    order: 29,
    name: 'Data Analytics',
    icon: '📈',
    group: 'Technology',
    level: 'Beginner',
    featured: false,
    description: 'SQL querying, BI dashboards, cohort analysis, and business metric reporting.',
    skills: ['Analytics', 'SQL', 'Dashboards'],
    videos: [
      makeVideo('cat-29', 1, 'Data Analytics Live Session', 'https://www.youtube.com/live/t5maoc2Wevc', 'Beginner'),
    ],
  },
  {
    id: 'cat-30',
    order: 30,
    name: 'Blockchain and Web3',
    icon: '⛓️',
    group: 'Technology',
    level: 'Intermediate',
    featured: false,
    description: 'Distributed ledgers, consensus mechanisms, smart contracts, and Web3 apps.',
    skills: ['Blockchain', 'Web3', 'Smart Contracts'],
    videos: [
      makeVideo('cat-30', 1, 'Blockchain & Web3 Playlist', 'https://youtube.com/playlist?list=PLxVihxZC42nF_MCN9PTvZMIifRjx9cZ2J', 'Intermediate'),
    ],
  },
  {
    id: 'cat-31',
    order: 31,
    name: 'UI/UX Design',
    icon: '🎨',
    group: 'Career Skills',
    level: 'Beginner',
    featured: false,
    description: 'Wireframing, design systems, usability testing, and human-centered interfaces.',
    skills: ['UI Design', 'UX Research', 'Figma'],
    videos: [
      makeVideo('cat-31', 1, 'UI/UX Design Playlist 1', 'https://youtube.com/playlist?list=PLdvOfoe7PXT0ouChAnR1nHlT8BJIo5hP_', 'Beginner'),
      makeVideo('cat-31', 2, 'UI/UX Principles Playlist 2', 'https://youtube.com/playlist?list=PLuFWe_wdsWMYbkw8DAhTe1d3xfz8eDuz2', 'Intermediate'),
    ],
  },
  {
    id: 'cat-32',
    order: 32,
    name: 'Mobile App Development',
    icon: '📱',
    group: 'Technology',
    level: 'Intermediate',
    featured: false,
    description: 'Native Android, Kotlin, cross-platform apps, and mobile architecture patterns.',
    skills: ['Android', 'Kotlin', 'Mobile UI'],
    videos: [
      makeVideo('cat-32', 1, 'Mobile App Dev Playlist 1', 'https://youtube.com/playlist?list=PLf4ZgZMb1EljrHq_RPWYdx2HmbGfYxAoH', 'Beginner'),
      makeVideo('cat-32', 2, 'Mobile Architecture Playlist 2', 'https://youtube.com/playlist?list=PLTV_nsuD2lf7JQvOmG9C-Nc4E0EL8DBoT', 'Intermediate'),
    ],
  },
  {
    id: 'cat-33',
    order: 33,
    name: 'Cybersecurity',
    icon: '🔐',
    group: 'Technology',
    level: 'Intermediate',
    featured: true,
    description: 'Threat modeling, network defense, cryptography, and secure engineering practices.',
    skills: ['Security', 'Networks', 'Cryptography'],
    videos: [
      makeVideo('cat-33', 1, 'Cybersecurity Complete Playlist', 'https://youtube.com/playlist?list=PLUqPY4LdD2v4EbHv8PAw5ZT4g4Gn-7Z1v', 'Intermediate'),
    ],
  },
  {
    id: 'cat-34',
    order: 34,
    name: 'AI and Machine Learning',
    icon: '🤖',
    group: 'Technology',
    level: 'Intermediate',
    featured: true,
    description: 'Supervised/unsupervised learning, model evaluation, and applied AI foundations.',
    skills: ['Machine Learning', 'AI', 'Python'],
    videos: [
      makeVideo('cat-34', 1, 'AI & Machine Learning Playlist', 'https://youtube.com/playlist?list=PLxRmJVet9ttSlrl4nqzqWZ5N-KHdHtpuX', 'Intermediate'),
    ],
  },
  {
    id: 'cat-35',
    order: 35,
    name: 'Quantum Computing',
    icon: '⚛️',
    group: 'Technology',
    level: 'Advanced',
    featured: false,
    description: 'Qubits, superposition, entanglement, quantum gates, and foundational algorithms.',
    skills: ['Qubits', 'Quantum Gates', 'Linear Algebra'],
    videos: [
      makeVideo('cat-35', 1, 'Quantum Computing Playlist 1', 'https://youtube.com/playlist?list=PLxVihxZC42nF_MCN9PTvZMIifRjx9cZ2J', 'Advanced'),
      makeVideo('cat-35', 2, 'Quantum Concepts Playlist 2', 'https://youtube.com/playlist?list=PLxhaPrr4aQ9lnBEOoy7r6KNlrTG_obLgr', 'Advanced'),
    ],
  },
  {
    id: 'cat-36',
    order: 36,
    name: 'Full Stack Development and Prompt Engineering',
    icon: '💻',
    group: 'Technology',
    level: 'Intermediate',
    featured: true,
    description: 'End-to-end web application engineering paired with effective LLM prompting.',
    skills: ['Full Stack', 'Prompt Engineering', 'MERN'],
    videos: [
      makeVideo('cat-36', 1, 'BTech IoT Telugu Channel', 'https://youtube.com/@btechiottelugu', 'Beginner'),
      makeVideo('cat-36', 2, 'Full Stack & Prompt Engineering Playlist', 'https://youtube.com/playlist?list=PLd3UqWTnYXOnbEBzbfrKLE6cNQLNpS8yB', 'Intermediate'),
    ],
  },
];

const BOOK_PALETTES = [
  'linear-gradient(135deg, #2563eb, #7c3aed)',
  'linear-gradient(135deg, #4f46e5, #06b6d4)',
  'linear-gradient(135deg, #7c3aed, #ec4899)',
  'linear-gradient(135deg, #0f766e, #2563eb)',
  'linear-gradient(135deg, #1d4ed8, #4f46e5)',
];

function makeBook(idx, category, title, author, description, level = 'Intermediate', group = 'Technology') {
  return {
    id: `book-${idx}`,
    category,
    title,
    author,
    description,
    level,
    group,
    gradient: BOOK_PALETTES[idx % BOOK_PALETTES.length],
  };
}

export const DEFAULT_LEARNING_BOOKS = [
  makeBook(1, 'System Architecture', 'Fundamentals of Software Architecture', 'Mark Richards and Neal Ford', 'Modern architecture patterns, modularity, and engineering trade-off analysis.', 'Advanced'),
  makeBook(2, 'Database Engineering', 'Designing Data-Intensive Applications', 'Martin Kleppmann', 'Deep guide to reliable, scalable, and maintainable distributed data systems.', 'Advanced'),
  makeBook(3, 'API Architecture and GraphQL', 'Patterns for API Design', 'Olaf Zimmermann', 'Battle-tested patterns for evolving robust, maintainable web APIs.', 'Intermediate'),
  makeBook(4, 'API Architecture and GraphQL', 'GraphQL in Action', 'Samer Buna', 'Practical design and implementation of GraphQL schemas, queries, and resolvers.', 'Intermediate'),
  makeBook(5, 'Data Engineering', 'Fundamentals of Data Engineering', 'Joe Reis and Matt Housley', 'Lifecycle-first guide to designing data architectures and pipelines.', 'Intermediate'),
  makeBook(6, 'Embedded Systems and IoT', 'Making Embedded Systems', 'Elecia White', 'Firmware architecture, hardware constraints, and real-time software patterns.', 'Intermediate'),
  makeBook(7, 'Robotics and Automation', 'Introduction to Robotics: Mechanics and Control', 'John J. Craig', 'Classic foundation covering manipulators, kinematics, dynamics, and control.', 'Advanced'),
  makeBook(8, 'Robotics and Automation', 'Robotic Technology and Flexible Automation', 'S.R. Deb and Sankha Deb', 'Industrial automation systems, actuators, sensors, and robotic workcells.', 'Advanced'),
  makeBook(9, 'AR/VR and Spatial Computing', 'The VR Book: Human-Centered Design for Virtual Reality', 'Jason Jerald', 'Perception, comfort, and interaction principles for spatial applications.', 'Intermediate'),
  makeBook(10, 'Game Development', 'Game Engine Architecture', 'Jason Gregory', 'How real-time game engines manage rendering, physics, audio, and memory.', 'Advanced'),
  makeBook(11, 'Game Development', 'The Art of Game Design: A Book of Lenses', 'Jesse Schell', 'Creative frameworks for designing engaging mechanics and player experiences.', 'Beginner'),
  makeBook(12, 'Ethical Hacking and Penetration Testing', 'The Pentester BluePrint', 'Phillip L. Wylie', 'Career roadmap and core skills for ethical hackers and penetration testers.', 'Beginner'),
  makeBook(13, 'Ethical Hacking and Penetration Testing', "The Web Application Hacker's Handbook", 'Dafydd Stuttard and Marcus Pinto', 'Comprehensive reference on finding and fixing web security vulnerabilities.', 'Advanced'),
  makeBook(14, 'Deep Learning and Computer Vision', 'Understanding Deep Learning', 'Simon J.D. Prince', 'Clear, modern introduction to neural networks, transformers, and diffusion.', 'Intermediate'),
  makeBook(15, 'Deep Learning and Computer Vision', 'Computer Vision: Models, Learning, and Inference', 'Simon J.D. Prince', 'Mathematical and probabilistic foundations of visual understanding.', 'Advanced'),
  makeBook(16, 'NLP and Language Models', 'Natural Language Processing in Action', 'Hobson Lane and others', 'Building semantic search, text pipelines, and language-powered apps.', 'Intermediate'),
  makeBook(17, 'Product Management', 'Product Management in Practice', 'Matt LeMay', 'Hands-on guide to prioritization, stakeholder alignment, and shipping value.', 'Beginner', 'Career Skills'),
  makeBook(18, 'Product Management', 'The Lean Product Playbook', 'Dan Olsen', 'Repeatable playbook for validating customer needs and achieving product-market fit.', 'Intermediate', 'Career Skills'),
  makeBook(19, 'Digital Growth Marketing', 'Digital Marketing Analytics: In Theory and in Practice', 'Kevin Hartman', 'Using data and attribution models to drive measurable growth campaigns.', 'Intermediate', 'Career Skills'),
  makeBook(20, 'Public Speaking and Keynotes', 'Presentation Zen', 'Garr Reynolds', 'Visual simplicity and storytelling principles for compelling talks.', 'Beginner', 'Career Skills'),
  makeBook(21, 'Public Speaking and Keynotes', 'Slide:ology', 'Nancy Duarte', 'Crafting persuasive visual slides that reinforce spoken narratives.', 'Beginner', 'Career Skills'),
  makeBook(22, 'High Productivity and Habits', 'The Power of Habit', 'Charles Duhigg', 'How cue-routine-reward loops shape individual and organizational performance.', 'Beginner', 'Career Skills'),
  makeBook(23, 'Executive Leadership', 'The Effective Executive', 'Peter F. Drucker', 'Timeless habits for time mastery, focus, and high-leverage leadership.', 'Advanced', 'Career Skills'),
  makeBook(24, 'AI and Machine Learning', 'Deep Learning', 'Goodfellow, Bengio and Courville', 'Comprehensive mathematical reference on deep neural networks.', 'Advanced'),
  makeBook(25, 'AI and Machine Learning', 'Artificial Intelligence: A Modern Approach', 'Russell and Norvig', 'Authoritative survey of search, planning, reasoning, and modern AI.', 'Advanced'),
  makeBook(26, 'AI and Machine Learning', 'AI Engineering', 'Chip Huyen', 'End-to-end engineering of foundation-model applications in production.', 'Intermediate'),
  makeBook(27, 'Data Science and Analytics', 'Data Science for Business', 'Foster Provost and Tom Fawcett', 'Analytical thinking and data-mining concepts for business decisions.', 'Intermediate'),
  makeBook(28, 'Data Science and Analytics', 'Data Science from Scratch', 'Joel Grus', 'Core algorithms and statistical intuition built step by step in Python.', 'Beginner'),
  makeBook(29, 'Cybersecurity', 'Cybersecurity For Dummies', 'Joseph Steinberg', 'Accessible introduction to threats, defenses, and security hygiene.', 'Beginner'),
  makeBook(30, 'Cybersecurity', 'Fundamentals of Cyber Security', 'Recommended Textbook', 'Core principles of confidentiality, integrity, availability, and risk.', 'Beginner'),
  makeBook(31, 'Cybersecurity', 'Practical Packet Analysis', 'Chris Sanders', 'Analyzing real network traffic with Wireshark to troubleshoot and defend.', 'Intermediate'),
  makeBook(32, 'Cybersecurity', "The Web Application Hacker's Handbook", 'Dafydd Stuttard and Marcus Pinto', 'Classic methodology for assessing and hardening modern web applications.', 'Advanced'),
  makeBook(33, 'Cloud and DevOps', 'The DevOps Handbook', 'Gene Kim et al.', 'Cultural and technical practices for rapid, reliable software delivery.', 'Intermediate'),
  makeBook(34, 'Cloud and DevOps', 'Cloud Native DevOps with Kubernetes', 'John Arundel and Justin Domingus', 'Building and operating resilient container platforms in production.', 'Intermediate'),
  makeBook(35, 'Cloud and DevOps', 'Cloud Computing: Concepts, Technology and Architecture', 'Thomas Erl et al.', 'Structured overview of cloud service models, virtualization, and architecture.', 'Intermediate'),
  makeBook(36, 'Mobile App Development', 'Android Programming for Beginners', 'John Horton', 'Hands-on introduction to building native Android apps from scratch.', 'Beginner'),
  makeBook(37, 'Mobile App Development', 'Clean Architecture for Android', 'Eran Boudjnah', 'Testable, modular layering for scalable Android applications.', 'Intermediate'),
  makeBook(38, 'UI/UX Design', 'The Design of Everyday Things', 'Don Norman', 'Foundational usability principles, affordances, and human-centered design.', 'Beginner', 'Career Skills'),
  makeBook(39, 'UI/UX Design', "Don't Make Me Think", 'Steve Krug', 'Practical web and app usability guidance for intuitive interfaces.', 'Beginner', 'Career Skills'),
  makeBook(40, 'Blockchain and Web3', 'Bitcoin and Cryptocurrency Technologies', 'Narayanan et al.', 'Technical deep dive into cryptographic ledgers and consensus.', 'Intermediate'),
  makeBook(41, 'Blockchain and Web3', 'Mastering Blockchain', 'Imran Bashir', 'Broad engineering guide to distributed ledgers and smart contracts.', 'Advanced'),
  makeBook(42, 'Blockchain and Web3', 'Blockchain and Web3', 'Winston Ma and Ken Huang', 'Industry perspective on decentralized infrastructure and digital assets.', 'Intermediate'),
  makeBook(43, 'Competitive Exams', 'Indian Polity', 'M. Laxmikanth', 'Structured reference covering constitutional framework and governance.', 'Intermediate', 'Career Skills'),
  makeBook(44, 'Competitive Exams', 'Quantitative Aptitude', 'R.S. Aggarwal', 'Practice-oriented guide for numerical ability and exam speed.', 'Beginner', 'Career Skills'),
  makeBook(45, 'Competitive Exams', "Lucent's General Knowledge", 'Recommended Textbook', 'Compact general awareness reference for competitive examinations.', 'Beginner', 'Career Skills'),
  makeBook(46, 'Fitness and Health', "ACSM's Complete Guide to Fitness and Health", 'American College of Sports Medicine', 'Evidence-based exercise, mobility, and wellness programming.', 'Beginner', 'Career Skills'),
  makeBook(47, 'Finance and Investing', 'The Intelligent Investor', 'Benjamin Graham', 'Foundational value-investing philosophy and margin-of-safety mindset.', 'Beginner', 'Career Skills'),
  makeBook(48, 'Finance and Investing', 'Common Stocks and Uncommon Profits', 'Philip A. Fisher', 'Qualitative analysis of high-growth businesses and long-term holding.', 'Intermediate', 'Career Skills'),
  makeBook(49, 'Startup and Business', 'The Lean Startup', 'Eric Ries', 'Build-measure-learn iteration for launching products under uncertainty.', 'Beginner', 'Career Skills'),
  makeBook(50, 'Personal Growth', 'Atomic Habits', 'James Clear', 'Small, compounding behavior changes that produce remarkable outcomes.', 'Beginner', 'Career Skills'),
  makeBook(51, 'Personal Growth', 'The 7 Habits of Highly Effective People', 'Stephen R. Covey', 'Principle-centered framework for personal and interpersonal effectiveness.', 'Beginner', 'Career Skills'),
  makeBook(52, 'Communication and Pitching', 'Pitch Anything', 'Oren Klaff', 'Structuring high-stakes pitches with clarity, framing, and confidence.', 'Intermediate', 'Career Skills'),
  makeBook(53, 'Communication and Pitching', 'Never Split the Difference', 'Chris Voss', 'Practical negotiation tactics grounded in tactical empathy.', 'Intermediate', 'Career Skills'),
  makeBook(54, 'LLM and Agentic AI Engineering', "LLM Engineer's Handbook", 'Paul Iusztin and Maxime Labonne', 'Designing, fine-tuning, evaluating, and deploying production LLMs.', 'Advanced'),
  makeBook(55, 'LLM and Agentic AI Engineering', 'Building Applications with AI Agents', 'Michael Albada', 'Patterns for multi-agent workflows, tools, memory, and reliability.', 'Advanced'),
  makeBook(56, 'Generative AI and RAG', 'Unlocking Data with Generative AI and RAG', 'Keith Bourne', 'Connecting enterprise knowledge to LLMs with retrieval-augmented generation.', 'Intermediate'),
  makeBook(57, 'Frontend and React.js', 'Eloquent JavaScript', 'Marijn Haverbeke', 'Deep, idiomatic introduction to modern JavaScript programming.', 'Beginner'),
  makeBook(58, 'Frontend and React.js', 'The Road to React', 'Robin Wieruch', 'Practical guide to building modern applications with React hooks and state.', 'Beginner'),
  makeBook(59, 'Backend and Microservices', 'Designing Data-Intensive Applications', 'Martin Kleppmann', 'Reliability, replication, partitioning, and distributed backend tradeoffs.', 'Advanced'),
  makeBook(60, 'Backend and Microservices', 'Monolith to Microservices', 'Sam Newman', 'Incremental migration patterns for decomposing monolithic backends.', 'Advanced'),
  makeBook(61, 'Full Stack Development', 'MERN Stack learning resources', 'Recommended Resource Set', 'MongoDB, Express, React, and Node.js full-stack engineering guide.', 'Intermediate'),
  makeBook(62, 'Prompt Engineering', 'Mastering Prompt Engineering', 'Recommended Textbook', 'Structured techniques for reliable LLM instructions and evaluation.', 'Intermediate'),
  makeBook(63, 'Prompt Engineering', 'Prompt Engineering for Generative AI', 'Recommended Textbook', 'Practical patterns for building dependable generative AI workflows.', 'Intermediate'),
  makeBook(64, 'Quantum Computing', 'Quantum Computing for Everyone', 'Chris Bernhardt', 'Approachable introduction to qubits, entanglement, and quantum logic.', 'Beginner'),
  makeBook(65, 'Quantum Computing', 'Quantum Computation and Quantum Information', 'Michael Nielsen and Isaac Chuang', 'Definitive graduate-level textbook on quantum algorithms and error correction.', 'Advanced'),
];
