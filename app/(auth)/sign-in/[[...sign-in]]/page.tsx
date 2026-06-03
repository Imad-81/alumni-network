import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="flex items-center justify-center">
      <SignIn
        appearance={{
          elements: {
            rootBox: "w-full",
            card: "shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-border rounded-[20px]",
          },
        }}
        fallbackRedirectUrl="/dashboard"
      />
    </div>
  );
}
