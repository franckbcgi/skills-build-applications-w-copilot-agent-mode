import { Activity, Team, User, Workout } from '../models/index.js';

export async function listActivities() {
  return Activity.find().lean();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function activityError(message: string, status: number) {
  return Object.assign(new Error(message), { status });
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw activityError('Activity details are required', 400);

  const { userId, teamId, type, minutes } = input;
  const objectIdPattern = /^[0-9a-f]{24}$/i;
  if (
    typeof userId !== 'string' || !objectIdPattern.test(userId) ||
    typeof teamId !== 'string' || !objectIdPattern.test(teamId) ||
    typeof type !== 'string' || !type.trim() ||
    typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0
  ) {
    throw activityError('Valid user, team, activity type, and positive minutes are required', 400);
  }

  const [user, team] = await Promise.all([
    User.exists({ _id: userId }),
    Team.exists({ _id: teamId }),
  ]);
  if (!user || !team) throw activityError('Activity user or team was not found', 404);

  return Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input)) throw activityError('Team details are required', 400);

  const { name, mascot } = input;
  const members = input.members ?? [];
  const objectIdPattern = /^[0-9a-f]{24}$/i;
  if (
    typeof name !== 'string' || !name.trim() ||
    typeof mascot !== 'string' || !mascot.trim() ||
    !Array.isArray(members) ||
    members.some((member) => typeof member !== 'string' || !objectIdPattern.test(member))
  ) {
    throw activityError('A team name, mascot, and valid member IDs are required', 400);
  }

  if (members.length > 0) {
    const existingMembers = await User.countDocuments({ _id: { $in: members } });
    if (existingMembers !== members.length) throw activityError('One or more team members were not found', 404);
  }

  return Team.create({ name: name.trim(), mascot: mascot.trim(), members });
}

export async function getLeaderboard() {
  const teams = await Team.aggregate([
    {
      $lookup: {
        from: Activity.collection.name,
        localField: '_id',
        foreignField: 'team',
        as: 'activities',
      },
    },
    { $addFields: { totalPoints: { $sum: '$activities.points' } } },
    { $sort: { totalPoints: -1, name: 1 } },
    { $project: { _id: 0, teamName: '$name', totalPoints: 1 } },
  ]);
  return teams.map((team, index) => ({ ...team, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) throw activityError('User was not found', 404);

  const [recentActivity, workouts] = await Promise.all([
    Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean(),
    Workout.find().lean(),
  ]);
  const activityFocus: Record<string, string> = {
    run: 'endurance',
    cycle: 'endurance',
    walk: 'endurance',
    strength: 'strength',
  };
  const recentFocus = recentActivity
    ? activityFocus[recentActivity.type.toLowerCase()]
    : undefined;
  const goalFocus = user.fitnessGoal.toLowerCase();
  const preferredFocus = recentFocus && workouts.some((workout) => workout.focus.toLowerCase() === recentFocus)
    ? recentFocus
    : goalFocus;

  return workouts
    .map((workout) => ({
      ...workout,
      reason: workout.focus.toLowerCase() === preferredFocus
        ? recentFocus === preferredFocus
          ? `Recommended based on your recent ${recentActivity?.type} activity.`
          : `Recommended to support your ${user.fitnessGoal} goal.`
        : `Recommended as an alternative to your ${user.fitnessGoal} goal.`,
    }))
    .sort((a, b) => Number(b.focus.toLowerCase() === preferredFocus) - Number(a.focus.toLowerCase() === preferredFocus));
}

export { User };
