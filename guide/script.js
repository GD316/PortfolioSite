(() => {
  const letter = document.getElementById("promise-letter");
  const letterTrigger = document.querySelector(".letter-trigger");
  const letterClose = document.querySelector(".letter-close");

  if (letter && letterTrigger && letterClose) {
    letterTrigger.addEventListener("click", () => letter.showModal());
    letterClose.addEventListener("click", () => letter.close());
    letter.addEventListener("click", (event) => {
      if (event.target === letter) letter.close();
    });
    letter.addEventListener("close", () => letterTrigger.focus());
  }

  const profiles = {
    momo: {
      name: "모모", image: "assets/molly/friend-badge2.png",
      intro: "“숲으로 돌아갈 방법, 같이 찾아보자!”",
      role: "숲을 되살릴 방법을 찾으러 지구로 떠나는 맏이",
      moment: "친구들과 카페를 열자는 생각을 가장 먼저 꺼내요"
    },
    nyami: {
      name: "냠이", image: "assets/molly/friend-badge4.png",
      intro: "“내가 키운 멜론으로 디저트를 만들어볼래!”",
      role: "직접 키운 멜론으로 새로운 디저트를 만드는 친구",
      moment: "첫 디저트를 친구들과 나누며 카페의 시작을 열어요"
    },
    lulu: {
      name: "루루", image: "assets/molly/friend-badge3.png",
      intro: "“잊지 않게 내가 전부 적어둘게!”",
      role: "여행의 기록과 카페의 레시피를 맡은 친구",
      moment: "새로 배운 레시피를 책에 적어 다음 메뉴로 이어가요"
    },
    meli: {
      name: "멜리", image: "assets/molly/friend-badge1.png",
      intro: "“우리 카페에 와줘서 고마워요!”",
      role: "손님과 친구들에게 마음을 전하는 막내",
      moment: "첫 손님 앞에서 용기 내어 먼저 인사해요"
    }
  };

  const profileDialog = document.getElementById("friend-profile-dialog");
  let lastTrigger = null;

  document.querySelectorAll("[data-profile]").forEach((button) => {
    button.addEventListener("click", () => {
      const profile = profiles[button.dataset.profile];
      if (!profile || !profileDialog) return;
      lastTrigger = button;
      const badge = profileDialog.querySelector(".profile-badge");
      badge.src = profile.image;
      badge.alt = profile.name + " 배지";
      profileDialog.querySelector("#profile-name").textContent = profile.name;
      profileDialog.querySelector(".profile-intro").textContent = profile.intro;
      profileDialog.querySelector("[data-role]").textContent = profile.role;
      profileDialog.querySelector("[data-moment]").textContent = profile.moment;
      profileDialog.showModal();
    });
  });

  const profileClose = profileDialog?.querySelector(".profile-close");
  profileClose?.addEventListener("click", () => profileDialog.close());
  profileDialog?.addEventListener("click", (event) => {
    if (event.target === profileDialog) profileDialog.close();
  });
  profileDialog?.addEventListener("close", () => lastTrigger?.focus());
})();
