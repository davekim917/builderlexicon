/** Places to read more, each opened and checked against the term before it was added. */
export interface Source {
  title: string;
  by: string;
  year?: number;
  url: string;
  about: string;
}

export const SOURCES: Readonly<Record<string, readonly Source[]>> = {
  'cache-stampede-singleflight': [
    {
      title: 'Scaling Memcache at Facebook',
      by: 'Nishtala and others, NSDI',
      year: 2013,
      url: 'https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala',
      about: 'Leases that let one request refill a key while the rest wait or take the old value.',
    },
    {
      title: 'Optimal Probabilistic Cache Stampede Prevention',
      by: 'Vattani, Chierichetti and Lowenstein, VLDB',
      year: 2015,
      url: 'https://www.vldb.org/pvldb/vol8/p886-vattani.pdf',
      about: 'Refreshing a key at random just before it expires, so it never runs out for everyone at once.',
    },
    {
      title: 'singleflight',
      by: 'Go package documentation',
      url: 'https://pkg.go.dev/golang.org/x/sync/singleflight',
      about: 'The small library that makes duplicate calls share one result.',
    },
  ],
  'shift-left': [
    {
      title: 'Shift-left testing',
      by: 'Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Shift-left_testing',
      about: 'Where the name comes from, and four ways teams test earlier.',
    },
    {
      title: 'What Is Shifting Left?',
      by: 'Confluent',
      url: 'https://www.confluent.io/learn/what-is-shift-left/',
      about: 'The same idea for data: check and clean it close to where it is made.',
    },
  ],
};
