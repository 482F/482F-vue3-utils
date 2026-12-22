{
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-25.11-small";

  outputs = {nixpkgs, ...}: let
    systems = ["x86_64-linux" "aarch64-darwin"];
    forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
  in {
    devShells = forAllSystems (pkgs: {
      default = pkgs.mkShell {
        buildInputs = [pkgs.nodejs_24 pkgs.pnpm pkgs.osv-scanner];
        # ブラウザのテストと VRT (pnpm run test:browser) が使う Chromium。
        # npm の playwright は、この nixpkgs の playwright-driver と同じ版に固定する (package.json)。版が違うと、ブラウザの版が合わずに起動しない
        PLAYWRIGHT_BROWSERS_PATH = "${pkgs.playwright-driver.browsers-chromium}";
        PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = "1";
        PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = "true";
        # VRT の画像を PC によらず同じにするため、Chromium が使うフォントをこの nixpkgs の IPA フォント (日本語も描ける) だけにする。
        # makeFontsConf は PC のフォントのディレクトリと /etc/fonts/conf.d も読むので使わず、それらを読まない設定を書く
        FONTCONFIG_FILE = pkgs.writeText "vueutil-fonts.conf" ''
          <?xml version="1.0"?>
          <!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd">
          <fontconfig>
            <dir>${pkgs.ipafont}</dir>
            <cachedir prefix="xdg">vueutil-fontconfig</cachedir>
            <alias><family>sans-serif</family><prefer><family>IPAPGothic</family></prefer></alias>
            <alias><family>serif</family><prefer><family>IPAPMincho</family></prefer></alias>
            <alias><family>monospace</family><prefer><family>IPAGothic</family></prefer></alias>
          </fontconfig>
        '';
        STORYBOOK_DISABLE_TELEMETRY = "1";
      };
    });
  };
}
