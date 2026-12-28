# Pulse desktop text chat

Each x64 archive has a host and a separate chat window. They were cross-compiled on an Apple silicon Mac. Both need runtime validation on the target OS. On Linux use glibc 2.34 or newer and GTK 3.

1. Extract the archive. Start PulseHost.exe on Windows or ./pulse-linux on Linux. Leave it running.
2. Open http://127.0.0.1:48742/ in a browser on that machine, create a profile and save the private profile key. Existing users on the same host can also link with a one-time code from a Mac.
3. Launch PulseChat.exe or ./pulse-chat. Enter the key or link code in the top box. For a link with two-step sign-in, enter the current authenticator code in the bottom field before selecting Connect.
4. Use Previous and Next to switch conversations. Send or clear a draft before switching. The client shows the latest 15 messages, shortened to 120 bytes each. Incoming activity refreshes every few seconds. Disconnect clears the key from client state.

For a remote test host, start the client with a single argument in the form `tls://chat.example.test@192.0.2.10:48737` and place the trusted CA in ca.pem in the working directory. Use the browser for setup, history, moderation and files. Calls, encrypted text and the gaming panel currently require a Mac.

The linux and windows source packages use the same chat logic and different native bindings. Build in the matching directory using Blood 0.0.25. Linux needs GTK 3 development files. Run `blood check` and `blood build -o pulse-chat` or `blood build -o PulseChat.exe`.

