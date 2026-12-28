# Portable Pulse host

The Windows and Linux servers share their protocol, permissions, web interface, storage and media relay with the Mac. This folder contains the portable entry point, text helpers and package descriptor. Build a package in a clean directory so the shared files have one source of truth.

Run in a POSIX shell at the root of this checkout with Blood 0.0.25 available. The same assembled directory can be copied to a Windows development machine.

```sh
build=$(mktemp -d)
cp native/host/*.blood native/host/package.lock "$build/"
for name in accounts browser_accounts browser_identity browser_security community database extensions gateway model operations relay secure transport web web_actions web_delivery web_developers web_files web_updates
do
    cp "native/pulse/$name.blood" "$build/"
done
cd "$build"
blood check
blood test
blood build -o pulse-linux
```

On Windows use `blood build -o PulseHost.exe` for the last command. Launch the host and visit [the local interface](http://127.0.0.1:48742/). Data goes in `PulseData` unless you set `PULSE_HOME`. Leave the process running while using a [desktop client](../desktop). See [host operations](../pulse/OPERATIONS.md) for deployment and backup details.
