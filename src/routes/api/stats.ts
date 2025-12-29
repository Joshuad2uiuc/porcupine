import { db } from '~/lib/db';
import { ONE_MONTH_MS, ONE_WEEK_MS } from '~/shared/constants/time';
import { DEFAULT_PAGE_SIZE } from '~/shared/constants/validation';

export const GET = async(_event: { request: Request }): Promise<Response> => {
  const [
    totalUsers,
    totalContent,
    totalPosts,
    totalLists,
    totalQueues,
    totalDomains,
    totalSessions
  ] = await Promise.all([
    db.user.count(),
    db.content.count(),
    db.post.count(),
    db.list.count(),
    db.queue.count(),
    db.domain.count(),
    db.session.count()
  ]);

  // Recent content and active users
  const recentContent = await db.content.count({
    where: {
      createdAt: {
        gte: new Date(Date.now() - ONE_WEEK_MS)
      }
    }
  });

  const activeUsers = await db.user.count({
    where: {
      createdAt: {
        gte: new Date(Date.now() - ONE_MONTH_MS)
      }
    }
  });

  // Group by queries
  const contentByType = await db.content.groupBy({
    by: ['type'],
    _count: { id: true }
  });

  const usersByRole = await db.user.groupBy({
    by: ['role'],
    _count: { id: true }
  });

  // Top domains - simplified approach
  const allDomains = await db.domain.findMany({
    take: DEFAULT_PAGE_SIZE
  });

  // Get content counts for each domain manually
  const domainsWithCounts = await Promise.all(
    allDomains.map(async(domain) => {
      const contentCount = await db.content.count({
        where: { domainId: domain.id }
      });
      return {
        name: domain.name,
        count: contentCount,
        isBlocked: domain.isBlocked
      };
    })
  );

  // Sort by count and take top 10
  const topDomains = domainsWithCounts
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const statsData = {
    overview: {
      totalUsers,
      totalContent,
      totalPosts,
      totalLists,
      totalQueues,
      totalDomains,
      totalSessions,
      recentContent,
      activeUsers
    },
    contentByType: contentByType.map(item => ({
      type: item.type,
      count: item._count.id
    })),
    usersByRole: usersByRole.map(item => ({
      role: item.role,
      count: item._count.id
    })),
    topDomains
  };

  return new Response(JSON.stringify(statsData), {
    headers: {
      'Content-Type': 'application/json'
    }
  });
};
