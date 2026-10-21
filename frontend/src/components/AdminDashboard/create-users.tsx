"use client";

import { authClient } from "@/lib/auth-client";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

async function handleCreateUsers(totalUsers: number) {
  // Create 50 new test users
  for (let i = totalUsers + 1; i < totalUsers + 50; i++) {
    const { data: newUser, error: errorNewUser } =
      await authClient.admin.createUser({
        email: `user${i}@test.local`,
        password: "password",
        name: `testuser${i}`,
        role: "user",
        data: { fullName: `Test User ${i}` },
      });
    // Only users without a "7" have their email verified
    if (newUser && !newUser.user.email.includes("7")) {
      const { data: updatedUser, error: errorUpdatedUser } =
        await authClient.admin.updateUser({
          userId: newUser.user.id,
          data: { emailVerified: true },
        });
    }
  }
}

export default function CreateUsers({ totalUsers }: { totalUsers: number }) {
  return (
    <Card
      className="p-2 m-0 cursor-pointer"
      onClick={() => handleCreateUsers(totalUsers)}
    >
      <CardHeader className="p-0 m-0 gap-0">
        <CardDescription className="text-xs">Create 50 users</CardDescription>
        <CardTitle className="text-xl font-extrabold">+50 users</CardTitle>
      </CardHeader>
    </Card>
  );
}
