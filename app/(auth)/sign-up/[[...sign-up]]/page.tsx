import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex items-center justify-center">
      <SignUp
        appearance={{
          elements: {
            rootBox: "w-full",
            card: "shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-border rounded-[20px]",
          },
        }}
        fallbackRedirectUrl="/onboarding"
      />
    </div>
  );
}
