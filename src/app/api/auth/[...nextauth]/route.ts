import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import dbConnect from "@/lib/mongoose";
import User from "@/lib/models/User";
import Project from "@/lib/models/Project";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "mock-client-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "mock-client-secret",
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        await dbConnect();
        try {
          // Check if user exists
          let existingUser = await User.findOne({ email: user.email });
          
          if (!existingUser) {
            // Create new user
            existingUser = await User.create({
              name: user.name,
              email: user.email,
              image: user.image,
              googleId: account.providerAccountId,
            });

            // Create a default project for the new user
            await Project.create({
              userId: existingUser._id,
              title: "Quantum Tunneling in DNA",
              description: "Initial hypothesis testing for quantum effects in biological mutations.",
              files: [
                { filename: "Quantum_Bio_2025.pdf", url: "#", status: "indexed" },
                { filename: "DNA_Mutation_Rates.pdf", url: "#", status: "indexed" }
              ],
              events: [
                { title: "Project Created", date: "Just now", type: "alert" },
                { title: "Quantum_Bio_2025.pdf Uploaded", date: "Just now", type: "upload" },
                { title: "Insight: Quantum entanglement likely", date: "Just now", type: "insight" }
              ],
              stats: {
                hypotheses: 3,
                insights: 1,
                nodes: 4092
              }
            });
          }
          return true;
        } catch (error) {
          console.error("Error during sign in:", error);
          return false;
        }
      }
      return true;
    },
    async session({ session, token }) {
      // Attach the user ID to the session object
      if (session.user) {
        await dbConnect();
        const dbUser = await User.findOne({ email: session.user.email });
        if (dbUser) {
          (session.user as any).id = dbUser._id.toString();
        }
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET || "insight-forge-secret-key-for-dev",
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
