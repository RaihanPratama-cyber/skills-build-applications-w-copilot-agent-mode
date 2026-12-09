import { Types } from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

class HttpError extends Error {
  status: number;
  statusCode: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.statusCode = status;
  }
}
function asRecord(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new HttpError(400, 'Request body must be a JSON object');
  return input as Record<string, unknown>;
}
function requiredString(body: Record<string, unknown>, field: string): string {
  const value = body[field];
  if (typeof value !== 'string' || !value.trim()) throw new HttpError(400, `${field} is required`);
  return value.trim();
}
function objectId(value: unknown, field: string): Types.ObjectId {
  if (typeof value !== 'string' || !Types.ObjectId.isValid(value)) throw new HttpError(400, `${field} must be a valid id`);
  return new Types.ObjectId(value);
}
export async function listActivities() {
  return Activity.find().sort({ occurredAt: -1 }).lean();
}
export async function createActivity(input: unknown) {
  const body = asRecord(input);
  const userId = objectId(body.userId ?? body.user, 'user');
  const teamId = objectId(body.teamId ?? body.team, 'team');
  const type = requiredString(body, 'type').toLowerCase();
  const minutes = body.minutes;
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) throw new HttpError(400, 'minutes must be a positive number');
  const occurredAt = body.occurredAt ? new Date(body.occurredAt as string) : new Date();
  if (Number.isNaN(occurredAt.getTime())) throw new HttpError(400, 'occurredAt must be a valid date');
  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user) throw new HttpError(404, 'User not found');
  if (!team) throw new HttpError(404, 'Team not found');
  const activity = await Activity.create({ user: userId, team: teamId, type, minutes, points: minutes, occurredAt });
  return activity.toObject();
}
export async function listTeams() {
  return Team.find().sort({ name: 1 }).lean();
}
export async function createTeam(input: unknown) {
  const body = asRecord(input);
  const name = requiredString(body, 'name');
  const mascot = requiredString(body, 'mascot');
  let members: Types.ObjectId[] = [];
  if (body.members !== undefined) {
    if (!Array.isArray(body.members)) throw new HttpError(400, 'members must be an array');
    members = body.members.map((member) => objectId(member, 'members'));
    const found = await User.countDocuments({ _id: { $in: members } });
    if (found !== members.length) throw new HttpError(404, 'One or more members were not found');
  }
  try {
    const team = await Team.create({ name, mascot, members });
    if (members.length) await User.updateMany({ _id: { $in: members } }, { $set: { team: team._id } });
    return team.toObject();
  } catch (error: any) {
    if (error?.code === 11000) throw new HttpError(409, 'A team with that name already exists');
    throw error;
  }
}
export async function getLeaderboard() {
  const [teams, totals] = await Promise.all([
    Team.find().lean(),
    Activity.aggregate([{ $group: { _id: '$team', totalPoints: { $sum: '$points' } } }]),
  ]);
  const pointsByTeam = new Map(totals.map((row: any) => [String(row._id), row.totalPoints]));
  return teams
    .map((team: any) => ({ team: team._id, teamName: team.name, totalPoints: pointsByTeam.get(String(team._id)) ?? 0 }))
    .sort((a, b) => b.totalPoints - a.totalPoints || a.teamName.localeCompare(b.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}
const focusByActivity: Record<string, string> = {
  run: 'endurance', running: 'endurance', cycle: 'endurance', cycling: 'endurance', swim: 'endurance', swimming: 'endurance', walk: 'endurance', walking: 'endurance',
  strength: 'strength', weights: 'strength', lifting: 'strength',
  yoga: 'mobility', stretch: 'mobility', stretching: 'mobility', flexibility: 'mobility',
};
export async function suggestWorkouts(userEmail: string) {
  const email = decodeURIComponent(userEmail).trim().toLowerCase();
  const user: any = await User.findOne({ email }).lean();
  if (!user) throw new HttpError(404, 'User not found');
  const activities = await Activity.find({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const latestType = activities[0]?.type?.toLowerCase();
  const activityFocus = latestType ? focusByActivity[latestType] : undefined;
  const goal = user.fitnessGoal?.toLowerCase();
  const workouts = await Workout.find().lean();
  const scored = workouts.map((workout: any) => {
    const focus = String(workout.focus).toLowerCase();
    let score = 0;
    if (activityFocus && focus === activityFocus) score += 2;
    if (goal && (focus === goal || goal.includes(focus))) score += 1;
    return { workout, score };
  }).sort((a, b) => b.score - a.score || String(a.workout.title).localeCompare(String(b.workout.title)));
  return scored.map(({ workout, score }) => ({
    ...workout,
    reason: score > 0 && latestType ? `Matches your recent ${latestType} activity and ${goal ?? 'fitness'} goal` : `A balanced ${workout.focus} workout for your ${goal ?? 'fitness'} goal`,
  }));
}
