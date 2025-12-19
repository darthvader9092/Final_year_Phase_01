
import { User, RoleType, UserWeights } from './types';

const INDIAN_NAMES = [
  "Aarav Sharma", "Aditi Rao", "Arjun Verma", "Ananya Iyer", "Advait Joshi",
  "Bhavna Patel", "Chaitanya Nair", "Deepika Padukone", "Devansh Gupta", "Esha Deol",
  "Farhan Khan", "Gautam Gambhir", "Ishaan Khatter", "Isha Ambani", "Kabir Singh",
  "Kavya Maran", "Lakshya Sen", "Meera Rajput", "Mohit Suri", "Neha Kakkar",
  "Omkar Das", "Pooja Hegde", "Pranav Anand", "Priyanka Chopra", "Rahul Dravid",
  "Riya Sen", "Rohan Bopanna", "Sania Mirza", "Siddharth Malhotra", "Sneha Ullal",
  "Tushar Kapoor", "Tanvi Azmi", "Udit Narayan", "Urfi Javed", "Varun Dhawan",
  "Vidya Balan", "Vihaan Samat", "Vicky K.", "Yuvraj Singh", "Zoya Akhtar",
  "Amitabh B.", "Shah Rukh K.", "Salman Khan", "Akshay Kumar", "Ranbir K.",
  "Alia Bhatt", "Kriti Sanon", "Sara Ali Khan", "Janhvi K.", "Anushka S."
];

const BIOS: Record<RoleType, string> = {
  Producer: "Primary energy supplier specializing in rooftop solar harvesting.",
  Consumer: "High-demand urban node with heavy electronic appliance usage.",
  Prosumer: "Balanced household using smart grid batteries to optimize trade."
};

export function initializeUsers(count: number): User[] {
  const users: User[] = [];
  
  users.push({
    id: "ADMIN_MINER_01",
    name: "Grid Central Authority",
    role: 'admin',
    password: '1234',
    energyBalance: 50000,
    coinBalance: 1000000,
    location: { x: 50, y: 50 },
    bio: "Supervisory node overseeing P2P consensus and market stability.",
    marketPower: 1.0,
    carbonPreference: 1.0,
    weights: { wp: 0.2, wq: 0.8, wMP: 0.5 }
  });

  for (let i = 0; i < count; i++) {
    const roleType: RoleType = i % 3 === 0 ? 'Producer' : (i % 3 === 1 ? 'Consumer' : 'Prosumer');
    
    // Weights initialization (Summing to roughly 1.0 per role logic)
    const weights: UserWeights = roleType === 'Consumer' 
      ? { wp: 0.4, wq: 0.2, wd: 0.2, wc: 0.2 }
      : { wp: 0.5, wq: 0.3, wMP: 0.2 };

    users.push({
      id: `user-${i}`,
      name: INDIAN_NAMES[i % INDIAN_NAMES.length],
      role: 'trader',
      roleType,
      bio: BIOS[roleType],
      password: '123',
      energyBalance: roleType === 'Producer' ? 2500 : (roleType === 'Consumer' ? 300 : 1200),
      coinBalance: Math.floor(Math.random() * 50000) + 15000,
      location: { x: Math.floor(Math.random() * 100), y: Math.floor(Math.random() * 100) },
      marketPower: Math.random(),
      carbonPreference: Math.random(),
      weights,
      isSimulated: true
    });
  }
  return users;
}

export function updateUserSimulations(users: User[]): User[] {
  return users.map(user => {
    if (user.role === 'admin') return user;
    let delta = user.roleType === 'Producer' ? (Math.random() * 400 - 100) : (user.roleType === 'Consumer' ? (Math.random() * 100 - 400) : (Math.random() * 400 - 200));
    return { ...user, energyBalance: Math.max(0, user.energyBalance + Math.floor(delta)) };
  });
}
