# LET IT DIE · Steam build 27277371

## 한국어

게임을 종료하고 세이브를 따로 백업한 뒤, 압축을 푼 폴더에서 `run.bat`을 실행하세요. 업데이트 후 세이브에 Lv.50 능력치가 남아 있어도 게임 DB는 Lv.45까지만 지원할 수 있습니다. 기존 확장 수치를 유지하려면 게임 실행 전에 메인 메뉴 **2번(Lv.50 강화 준비)**을 다시 적용하세요.

가방 +50칸 확장을 모두 해제한 뒤에도 비어 있는 도구 기록 때문에 같은 빌드의 파이터 DB 복원이 막히던 문제를 수정했습니다. 가방 확장 전에 만든 백업으로 복원할 때는 먼저 해당 클래스의 가방 확장을 모두 해제하세요. 새 게임 데이터나 다른 설정을 덮어쓰는 복원은 계속 차단합니다. DB 복원만으로 세이브에 기록된 능력치가 되돌아가지는 않습니다.

현재 빌드의 DB와 기존 세이브 두 형식의 복사본에서 읽기, 파이터 최대 강화, 다시 읽기, 가방 확장과 해제, 백업 복원을 확인했습니다. 실제 게임에서의 능력치와 재접속 후 유지는 아직 확인하지 않았습니다.

## English

Close the game, make a separate save backup and run `run-en.bat` from the extracted folder. After the update, a save can still contain level 50 stats while the game DB only goes up to 45. To keep those stats, use main menu **option 2 (Prepare Lv.50 upgrades)** before launching the game.

The tool now recognizes its own empty bag tracking table after all +50 upgrades have been removed. To restore a fighter DB backup taken before expanding bags, disable those upgrades for every affected class first. The tool still refuses a restore that would overwrite newer game data or other settings. Restoring the DB alone leaves the fighter values in your save unchanged.

### Checks on copies

- Read and reloaded both legacy numeric `.sav` and nested `brggame.sav` files. Verified edits and byte-identical save backups.
- Expanded grade 6 stat levels from 45 to 50 and the experience table from 280 to 500. The maximum All-Rounder preset produced level 311 with nine decal slots.
- Enabled and removed the 50-slot expansion for all eight grade 6 classes. Confirmed that the restored DB matched the initial snapshot byte for byte.
- Verified that the item and automatic shop tables stayed unchanged while applying and restoring SPLithium cost, Jackal timing and blueprint options, M2G damage compensation and bag upgrades.
- Confirmed that a previous-build DB and a restore that would erase active bag upgrades were rejected before writing.

These checks cover local file handling. Gameplay and persistence after restarting the game still need in-game testing.

To repeat the DB test, point `LID_SAVE_BUILD27277371_DB` at a clean copy of this build's `masters.db` and run `node --no-warnings --test tests/build-27277371.test.js` from a source checkout.
