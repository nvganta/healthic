import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getOrCreateUser } from '@/agent/tools/user-helper';

export async function GET(request: NextRequest) {
  try {
    const user = await getOrCreateUser();
    const { searchParams } = new URL(request.url);
    const goalId = searchParams.get('goalId');

    let targets;
    if (goalId) {
      targets = await sql`
        SELECT wt.*, g.title as goal_title
        FROM weekly_targets wt
        JOIN goals g ON wt.goal_id = g.id
        WHERE wt.goal_id = ${goalId}
          AND g.user_id = ${user.id}::uuid
        ORDER BY wt.week_start ASC
      `;
    } else {
      targets = await sql`
        SELECT wt.*, g.title as goal_title
        FROM weekly_targets wt
        JOIN goals g ON wt.goal_id = g.id
        WHERE g.user_id = ${user.id}::uuid
        ORDER BY wt.week_start ASC
      `;
    }

    return NextResponse.json({
      targets: targets.map((t) => ({
        id: t.id,
        goalId: t.goal_id,
        goalTitle: t.goal_title,
        weekStart: t.week_start,
        targetValue: t.target_value,
        actualValue: t.actual_value,
        notes: t.notes, // Contains weekNumber, description, dailyActions
        createdAt: t.created_at,
      })),
    });
  } catch (error) {
    console.error('Error fetching weekly targets:', error);
    return NextResponse.json({ targets: [], error: 'Failed to fetch weekly targets' }, { status: 500 });
  }
}
