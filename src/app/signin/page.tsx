import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import { PageLayout } from "@/components/page-layout"
import { SignInCard } from "@/components/sign-in-card"
import { Center } from "@astryxdesign/core/Center"

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>
}) {
  const session = await getSession()

  if (session?.user) {
    redirect("/")
  }

  const { error } = await searchParams

  return (
    <PageLayout user={null}>
      <Center height="calc(100vh - 7rem)">
        <SignInCard hasError={Boolean(error)} />
      </Center>
    </PageLayout>
  )
}
