/** The shape of data.json, with shorter texts. Scores are out of order on purpose. */
export const dataFile = {
  currentUser: user('juliusomo'),
  comments: [
    {
      id: 1,
      content: 'How long have you been coding for?',
      createdAt: '2 weeks ago',
      score: 5,
      user: user('maxblagun'),
      replies: [
        {
          id: 3,
          content: 'Focus on the fundamentals first.',
          createdAt: '1 week ago',
          score: 1,
          replyingTo: 'maxblagun',
          user: user('ramsesmiron'),
        },
        {
          id: 4,
          content: "I couldn't agree more.",
          createdAt: '2 days ago',
          score: 2,
          replyingTo: 'ramsesmiron',
          user: user('juliusomo'),
        },
      ],
    },
    {
      id: 2,
      content: 'Impressive!',
      createdAt: '1 month ago',
      score: 12,
      user: user('amyrobson'),
      replies: [],
    },
  ],
};

function user(username: string) {
  const path = `./images/avatars/image-${username}`;
  return { username, image: { png: `${path}.png`, webp: `${path}.webp` } };
}

/** Makes fetch answer with this JSON */
export function mockFetch(body: unknown, init?: ResponseInit) {
  return vi
    .spyOn(window, 'fetch')
    .mockImplementation(() => Promise.resolve(new Response(JSON.stringify(body), init)));
}
