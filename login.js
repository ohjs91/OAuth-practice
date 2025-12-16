const kakaoLoginButton = document.querySelector("#kakao");
const naverLoginButton = document.querySelector("#naver");
const userImage = document.querySelector("img");
const userName = document.querySelector("#user_name");
const logoutButton = document.querySelector("#logout_button");
const kakaoClientId = "08cc14692ee37ed5d03bd83b0e3d71c1";
const redirectUri = "http://127.0.0.1:13938";
const naverClientId = "yTs4F_aIfAcL9znO120I";
const naverClientSecret = "2Gppd1HkRR";
const naverSecret = "it is me";

let kakaoAccessToken = "";
let naverAccessToken = "";
let currentOAuthService = "";

function renderUserInfo(imgUrl, name) {
  userImage.src = imgUrl;
  userName.textContent = name;
}

kakaoLoginButton.onclick = () => {
  location.href = `https://kauth.kakao.com/oauth/authorize?client_id=${kakaoClientId}&redirect_uri=${redirectUri}&response_type=code`;
};
naverLoginButton.onclick = () => {
  location.href = `https://nid.naver.com/oauth2.0/authorize?client_id=${naverClientId}&response_type=code&redirect_uri=${redirectUri}&state=${naverSecret}`;
};
window.onload = () => {
  const url = new URL(location.href);
  const urlParams = url.searchParams;
  const authorizationCode = urlParams.get("code");
  const naverState = urlParams.get("state");
  //   console.log(authorizationCode);
  if (authorizationCode) {
    if (naverState) {
      axios
        .post("http://localhost:3000/naver/login", {
          authorizationCode,
        })
        .then((res) => {
          naverAccessToken = res.data;
          return axios.post("http://localhost:3000/naver/userinfo", {
            naverAccessToken,
          });
        })
        .then((res) => {
          renderUserInfo(res.data.profile_image, res.data.name);
          currentOAuthService = "naver";
        });
    } else {
      axios
        .post("http://localhost:3000/kakao/login", {
          authorizationCode,
        })
        .then((res) => {
          kakaoAccessToken = res.data;
          return axios.post("http://localhost:3000/kakao/userinfo", {
            kakaoAccessToken,
          });
        })
        .then((res) => {
          renderUserInfo(res.data.profile_image, res.data.nickname);
          currentOAuthService = "kakao";
        });
    }
  }
};

logoutButton.onclick = () => {
  if (currentOAuthService === "kakao") {
    axios
      .delete("http://localhost:3000/kakao/logout", {
        data: { kakaoAccessToken },
      })
      .then((res) => {
        console.log(res.data);
        kakaoAccessToken = "";
        currentOAuthService = "";
        renderUserInfo("", "");
      });
  } else if (currentOAuthService === "naver") {
    axios
      .delete("http://localhost:3000/naver/logout", {
        data: { naverAccessToken },
      })
      .then((res) => {
        console.log(res.data);
        naverAccessToken = "";
        currentOAuthService = "";
        renderUserInfo("", "");
      });
  }
};
