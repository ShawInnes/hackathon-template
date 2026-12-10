import { signInAction } from "@/lib/actions/sign-in"
import { Card } from "@astryxdesign/core/Card"
import { Heading } from "@astryxdesign/core/Heading"
import { Text } from "@astryxdesign/core/Text"
import { Button } from "@astryxdesign/core/Button"
import { VStack } from "@astryxdesign/core/VStack"

export function SignInCard({ hasError = false }: { hasError?: boolean }) {
  return (
    <Card width={384}>
      <VStack gap={4} align="center">
        <VStack gap={1} align="center">
          <Heading level={1} justify="center">
            Welcome
          </Heading>
          <Text color="secondary">Sign in to access the app</Text>
        </VStack>
        {hasError && (
          <Text role="alert" justify="center">
            Sign-in failed. Please try again or contact your identity provider administrator.
          </Text>
        )}
        <form action={signInAction} className="w-full">
          <Button type="submit" label="Sign in with SSO" width="100%" />
        </form>
      </VStack>
    </Card>
  )
}
