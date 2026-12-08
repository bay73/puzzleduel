# Creating and updating puzzles over HTTP

Puzzles can be created and edited without the web forms by calling the same endpoints the author page uses. All calls need a logged-in session cookie, and the account must have the `author` role.

Replace `HOST`, `TYPE_CODE`, `DIMENSION` and `PUZZLE_ID` in the examples below.

## 1. Log in

```bash
curl -c cookies.txt -d 'email=YOU@example.com' --data-urlencode 'password=YOUR_PASSWORD' https://HOST/users/login
```

A 302 redirect to `/` means success; a redirect to `/users/login` means the login failed.

## 2. Create an empty puzzle

```bash
curl -b cookies.txt -s -o /dev/null -w '%{redirect_url}\n' https://HOST/single/TYPE_CODE/DIMENSION/new
```

- `TYPE_CODE` is the puzzle type code and `DIMENSION` is the grid size, both exactly as they appear in the URL the author page uses (e.g. `9x9`).
- The response redirects to `/single/<puzzleid>/author/`; take the puzzle id from that URL.
- The new puzzle starts with empty data and the tag `daily`.

## 3. Read the current data (optional)

```bash
curl -b cookies.txt https://HOST/puzzles/PUZZLE_ID/get
```

This returns the stored puzzle data as JSON, for your own puzzles only. Fetching a puzzle saved through the web form is the easiest way to see the data layout for a type.

## 4. Save or update

```bash
curl -b cookies.txt -H 'Content-Type: application/json' -d '{"tag":"daily","difficulty":120000,"comment":"my note","a1":"1","b2":"3","edges":{"a1-r":"1"}}' https://HOST/puzzles/PUZZLE_ID/edit
```

- **Reserved fields:** `tag`, `difficulty` (milliseconds) and `comment` are stored as puzzle fields. Send all three every time, because an omitted one is cleared.
- **Puzzle data:** every other key in the body becomes the puzzle data and replaces what was there. The cell and edge keys in the example are illustrative; copy the real layout from step 3.
- **Value types:** the web form sends values as strings, so keep them as strings in JSON (`"1"`, not `1`) to match what it stores.
- **Success** returns `{"status":"OK"}`.
- **Changing the data wipes results:** all solving times and action logs for that puzzle are deleted.
- **Published puzzles are locked:** the call returns 403.

## 5. Delete

```bash
curl -b cookies.txt -X POST https://HOST/puzzles/PUZZLE_ID/delete
```

Deletion is refused with 403 if a `daily` puzzle already has a publish date, or if the tag is anything other than `daily`, `temporary` or empty.

## Status codes

| Code | Meaning |
|---|---|
| 403 | Not logged in, or the puzzle is published or already in use |
| 404 | The puzzle does not exist or is not yours |
