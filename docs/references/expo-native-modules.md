# Expo native modules

## Compile check

After editing a module's Android code (`modules/<name>/android`: Kotlin, manifest, `build.gradle`), compile it before handing back:

```sh
cd android && bash gradlew :<name>:compileDebugKotlin
```

Done when it ends with `BUILD SUCCESSFUL`. A run that fails with "Approval required" for a host needs that host allowed; see the network note in `sandbox-android-sdk.md`. Device builds stay on the host.

Cover a decision that depends on phone state or a system service's answer with a Robolectric test in the module. When a module has tests, run `:<name>:testDebugUnitTest` instead of the compile task; it compiles the module too.

## Depending on another Expo package

Packages whose `expo-module.config.json` has an `android.publication` entry are linked as prebuilt AARs, so `project(':<package>')` does not exist. In the module's `build.gradle`, depend on the published artifact, read from that entry, and fall back to the Gradle project when the package is built from source. Resolve `package.json` and read the config beside it, because a package's `exports` can hide `expo-module.config.json` (`@expo/ui` does):

```groovy
def packageJson = new File(
  providers.exec {
    workingDir(projectDir)
    commandLine("node", "--print", "require.resolve('<package>/package.json')")
  }.standardOutput.asText.get().trim()
)
def publication = new groovy.json.JsonSlurper().parse(
  new File(packageJson.parentFile, "expo-module.config.json")
).android.publication

dependencies {
  implementation findProject(':<project>') ?: "${publication.groupId}:${publication.artifactId}:${publication.version}"
}
```

`<package>` is the npm name; `<project>` is that name without a leading `@` and with `/` replaced by `-`.

## Naming view events

Expo registers every view event as direct, and React Native throws `Event cannot be both direct and bubbling` at runtime when the name is already a bubbling event, which the compile check misses. Before naming an event `onFoo`, confirm that `topFoo`, React Native's internal name for it, is absent from `bubblingEventTypes` in `node_modules/react-native/Libraries/NativeComponent/BaseViewConfig.android.js` (`BaseViewConfig.ios.js` for iOS); when it is there, name the event after its object (`onSelect` → `onOptionSelect`).
