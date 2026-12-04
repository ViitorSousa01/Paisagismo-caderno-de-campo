import { readFile, writeFile } from 'node:fs/promises'

const manifestPath = 'android/app/src/main/AndroidManifest.xml'
let manifest = await readFile(manifestPath, 'utf8')

manifest = manifest.replace(/<application\b([^>]*)>/, (match, attributes) => {
  const safeAttributes = attributes.includes('android:allowBackup')
    ? attributes.replace(/android:allowBackup="[^"]*"/, 'android:allowBackup="false"')
    : attributes + ' android:allowBackup="false"'
  return '<application' + safeAttributes + '>'
})

if (!manifest.includes('android:scheme="br.com.verdeos.app"')) {
  const activity = /(<activity\b[^>]*android:name="\.MainActivity"[^>]*>)([\s\S]*?)(<\/activity>)/m
  if (!activity.test(manifest)) throw new Error('MainActivity não encontrada no AndroidManifest.xml')
  manifest = manifest.replace(activity, (_, open, body, close) => {
    const deepLink = '\n            <intent-filter android:autoVerify="false">\n                <action android:name="android.intent.action.VIEW" />\n                <category android:name="android.intent.category.DEFAULT" />\n                <category android:name="android.intent.category.BROWSABLE" />\n                <data android:scheme="br.com.verdeos.app" android:host="auth" android:pathPrefix="/callback" />\n            </intent-filter>'
    return open + body + deepLink + '\n        ' + close
  })
}

await writeFile(manifestPath, manifest)
console.log('Deep link e armazenamento seguro configurados no AndroidManifest.xml')
