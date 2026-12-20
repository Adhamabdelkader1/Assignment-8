var cNameIn = document.getElementById("name");
var cPhoneIn = document.getElementById("phone");
var cEmailIn = document.getElementById("email");
var cAddressIn = document.getElementById("address");
var cGroupIn = document.getElementById("group");
var cNotesIn = document.getElementById("notes");
var cFavIn = document.getElementById("isFavorite");
var cEmgIn = document.getElementById("isEmergency");
var cPhotoIn = document.getElementById("photo");
var previewElm = document.getElementById("preview");
var searchIn = document.getElementById("search");
var modalTitle = document.getElementById("modalTitle");
var formElm = document.getElementById("form");
var bootstrapModal = new bootstrap.Modal(document.getElementById("modal"));

var namePattern = /^[a-zA-Z\u0600-\u06FF\s]{2,50}$/;
var phonePattern = /^(\+20|0020|20)?0?1[0125][0-9]{8}$/;
var emailPattern = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

var contacts = [];
if (localStorage.getItem("contacts") != null) {
  contacts = JSON.parse(localStorage.getItem("contacts"));
}
var currentIndex = -1; 
var currentImage = "";

displayContacts();


function addContact() {
  var contact = {
    name: cNameIn.value.trim(),
    phone: cPhoneIn.value.trim(),
    email: cEmailIn.value.trim(),
    address: cAddressIn.value.trim(),
    group: cGroupIn.value,
    notes: cNotesIn.value.trim(),
    isFavorite: cFavIn.checked,
    isEmergency: cEmgIn.checked,
    image: currentImage
  };
  contacts.push(contact);
  saveAndClose("Contact has been added successfully.");
}

function setUpFormToUpdateContact(index) {
  clearForm();
  currentIndex = index;
  cNameIn.value = contacts[index].name;
  cPhoneIn.value = contacts[index].phone;
  cEmailIn.value = contacts[index].email;
  cAddressIn.value = contacts[index].address;
  cGroupIn.value = contacts[index].group;
  cNotesIn.value = contacts[index].notes;
  cFavIn.checked = contacts[index].isFavorite;
  cEmgIn.checked = contacts[index].isEmergency;
  currentImage = contacts[index].image;
  showPreview();
  modalTitle.innerHTML = "Edit Contact";
  bootstrapModal.show();
}

function updateContact() {
  contacts[currentIndex].name = cNameIn.value.trim();
  contacts[currentIndex].phone = cPhoneIn.value.trim();
  contacts[currentIndex].email = cEmailIn.value.trim();
  contacts[currentIndex].address = cAddressIn.value.trim();
  contacts[currentIndex].group = cGroupIn.value;
  contacts[currentIndex].notes = cNotesIn.value.trim();
  contacts[currentIndex].isFavorite = cFavIn.checked;
  contacts[currentIndex].isEmergency = cEmgIn.checked;
  contacts[currentIndex].image = currentImage;
  saveAndClose("Contact has been updated successfully.");
}

function deleteContact(index) {
  Swal.fire({
    title: "Delete Contact?",
    text: "Are you sure you want to delete " + contacts[index].name + "? This action cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#6b7280",
    confirmButtonText: "Yes, delete it!"
  }).then(function (result) {
    if (result.isConfirmed) {
      contacts.splice(index, 1);
      localStorage.setItem("contacts", JSON.stringify(contacts));
      displayContacts();
      Swal.fire({ icon: "success", title: "Deleted!", timer: 1500, showConfirmButton: false });
    }
  });
}

function toggleFavorite(index) {
  contacts[index].isFavorite = !contacts[index].isFavorite;
  localStorage.setItem("contacts", JSON.stringify(contacts));
  displayContacts();
}

function toggleEmergency(index) {
  contacts[index].isEmergency = !contacts[index].isEmergency;
  localStorage.setItem("contacts", JSON.stringify(contacts));
  displayContacts();
}


function openAddForm() {
  clearForm();
  bootstrapModal.show();
}

function clearForm() {
  formElm.reset();
  currentIndex = -1;
  currentImage = "";
  showPreview();
  modalTitle.innerHTML = "Add New Contact";
  cNameIn.classList.remove("is-invalid");
  cPhoneIn.classList.remove("is-invalid");
  cEmailIn.classList.remove("is-invalid");
  document.getElementById("nameError").classList.add("d-none");
  document.getElementById("phoneError").classList.add("d-none");
  document.getElementById("emailError").classList.add("d-none");
}

function saveAndClose(message) {
  localStorage.setItem("contacts", JSON.stringify(contacts));
  displayContacts();
  bootstrapModal.hide();
  Swal.fire({ icon: "success", title: "Done!", text: message, timer: 1500, showConfirmButton: false });
}

function showPreview() {
  if (currentImage == "") {
    previewElm.innerHTML = `<i class="fa-solid fa-user"></i>`;
  } else {
    previewElm.innerHTML = `<img src="${currentImage}" alt="" onerror="this.outerHTML='<i class=&quot;fa-solid fa-user&quot;></i>'">`;
  }
}

cPhotoIn.addEventListener("change", function () {
  if (cPhotoIn.files.length > 0) {
    currentImage = "./images/" + cPhotoIn.files[0].name;
    showPreview();
  }
});

formElm.addEventListener("submit", function (e) {
  e.preventDefault();

  var nameOk = validate("nameError", "name", namePattern);
  var phoneOk = validate("phoneError", "phone", phonePattern);
  var emailOk = true;
  if (cEmailIn.value.trim() != "") {
    emailOk = validate("emailError", "email", emailPattern);
  }
  if (!nameOk || !phoneOk || !emailOk) {
    Swal.fire({ icon: "error", title: "Invalid Data", text: "Please check the highlighted fields." });
    return;
  }

  
  for (var i = 0; i < contacts.length; i++) {
    if (i != currentIndex && contacts[i].phone == cPhoneIn.value.trim()) {
      Swal.fire({ icon: "error", title: "Duplicate Phone Number", text: "This number already belongs to " + contacts[i].name });
      return;
    }
  }

  if (currentIndex == -1) {
    addContact();
  } else {
    updateContact();
  }
});

cNameIn.addEventListener("input", function () { validate("nameError", "name", namePattern); });
cPhoneIn.addEventListener("input", function () { validate("phoneError", "phone", phonePattern); });
cEmailIn.addEventListener("input", function () {
  if (cEmailIn.value == "") {
    cEmailIn.classList.remove("is-invalid");
    document.getElementById("emailError").classList.add("d-none");
  } else {
    validate("emailError", "email", emailPattern);
  }
});

function validate(alertElmID, inputID, pattern) {
  var alertElm = document.getElementById(alertElmID);
  var input = document.getElementById(inputID);

  input.classList.remove("is-invalid");
  alertElm.classList.add("d-none");

  if (!pattern.test(input.value.trim())) {
    input.classList.add("is-invalid");
    alertElm.classList.remove("d-none");
    return false;
  }
  return true;
}


function getAvatar(c, size, withBadges) {
  var words = c.name.trim().split(" ");
  var letters = words[0].charAt(0);
  if (words.length > 1) {
    letters += words[words.length - 1].charAt(0);
  }
  var inner = letters.toUpperCase();
  if (c.image) {
    inner = `<img src="${c.image}" alt="" onerror="this.outerHTML='${letters.toUpperCase()}'">`;
  }
  var badges = "";
  if (withBadges && c.isEmergency) {
    badges += `<span class="dot" style="bottom:-2px;background:#f43f5e"><i class="fa-solid fa-heart-pulse"></i></span>`;
  }
  if (withBadges && c.isFavorite) {
    badges += `<span class="dot" style="top:-2px;background:#fbbf24"><i class="fa-solid fa-star"></i></span>`;
  }
  return `<div class="av ${size} av${c.name.length % 8}">${inner}${badges}</div>`;
}

function displayContacts() {
  var term = searchIn.value.toLowerCase().trim();
  var container = "";
  var favCount = 0;
  var emgCount = 0;

  for (var i = 0; i < contacts.length; i++) {
    var c = contacts[i];
    if (c.isFavorite) favCount++;
    if (c.isEmergency) emgCount++;

    if (c.name.toLowerCase().includes(term) || c.phone.includes(term) || c.email.toLowerCase().includes(term)) {
      container += getCard(c, i);
    }
  }

  if (container == "") {
    container = `<div class="empty" style="padding:80px 0">
      <i class="fa-solid fa-address-book" style="font-size:30px;color:#d1d5db;display:block;margin-bottom:16px"></i>
      <p style="color:#6b7280;font-weight:500">No contacts found</p>
      <p style="font-size:14px;margin-top:4px">Click "Add Contact" to get started</p></div>`;
  }
  document.getElementById("grid").innerHTML = container;

  displaySide("isFavorite", "f", "favList", "favListM", "No favorites yet");
  displaySide("isEmergency", "e", "emgList", "emgListM", "No emergency contacts");

  document.getElementById("total").innerHTML = contacts.length;
  document.getElementById("favCount").innerHTML = favCount;
  document.getElementById("emgCount").innerHTML = emgCount;
  document.getElementById("desc").innerHTML = "Manage and organize your " + contacts.length + " contacts";
}

function getCard(c, i) {
  var details = "";
  if (c.email) {
    details += `<div class="c-row"><div class="ic v"><i class="fa-solid fa-envelope"></i></div><span class="t">${c.email}</span></div>`;
  }
  if (c.address) {
    details += `<div class="c-row"><div class="ic g"><i class="fa-solid fa-location-dot"></i></div><span class="t">${c.address}</span></div>`;
  }

  var tags = "";
  if (c.group) {
    tags += `<span class="tag tg-${c.group}">${c.group}</span>`;
  }
  if (c.isEmergency) {
    tags += `<span class="tag tg-emg"><i class="fa-solid fa-heart-pulse" style="font-size:10px"></i>Emergency</span>`;
  }

  var mailBtn = "";
  if (c.email) {
    mailBtn = `<a href="mailto:${c.email}" class="ab mail" title="Email"><i class="fa-solid fa-envelope"></i></a>`;
  }

  var favClass = "";
  var favIcon = "fa-regular fa-star";
  if (c.isFavorite) {
    favClass = "on";
    favIcon = "fa-solid fa-star";
  }
  var emgClass = "";
  var emgIcon = "fa-regular fa-heart";
  if (c.isEmergency) {
    emgClass = "on";
    emgIcon = "fa-solid fa-heart-pulse";
  }

  return `<div class="ccard">
    <div class="c-body">
      <div class="c-top">
        ${getAvatar(c, "", true)}
        <div class="c-info">
          <h3 class="c-name">${c.name}</h3>
          <div class="c-row c-phone"><div class="ic p"><i class="fa-solid fa-phone"></i></div><span class="t">${c.phone}</span></div>
        </div>
      </div>
      <div class="c-rows">${details}</div>
      <div class="tags">${tags}</div>
    </div>
    <div class="c-foot">
      <div>
        <a href="tel:${c.phone}" class="ab call" title="Call"><i class="fa-solid fa-phone"></i></a>
        ${mailBtn}
      </div>
      <div>
        <button class="ab fav ${favClass}" onclick="toggleFavorite(${i})"><i class="${favIcon}"></i></button>
        <button class="ab emg ${emgClass}" onclick="toggleEmergency(${i})"><i class="${emgIcon}"></i></button>
        <button class="ab edit" onclick="setUpFormToUpdateContact(${i})"><i class="fa-solid fa-pen"></i></button>
        <button class="ab del" onclick="deleteContact(${i})"><i class="fa-solid fa-trash"></i></button>
      </div>
    </div>
  </div>`;
}


function displaySide(key, cls, bigId, smallId, emptyText) {
  var big = "";
  var small = "";
  for (var i = 0; i < contacts.length; i++) {
    var c = contacts[i];
    if (c[key]) {
      big += `<a href="tel:${c.phone}" class="s-item ${cls}">${getAvatar(c, "s", false)}
        <div><h4 class="text-truncate">${c.name}</h4><p class="text-truncate">${c.phone}</p></div>
        <span class="s-call"><i class="fa-solid fa-phone"></i></span></a>`;
      small += `<a href="tel:${c.phone}" class="s-mini ${cls}">${getAvatar(c, "xs", false)}
        <div class="mini-txt"><h4 class="text-truncate">${c.name}</h4><p class="text-truncate">${c.phone}</p></div>
        <span class="s-call"><i class="fa-solid fa-phone"></i></span></a>`;
    }
  }
  if (big == "") {
    big = small = `<div class="empty">${emptyText}</div>`;
  }
  document.getElementById(bigId).innerHTML = big;
  document.getElementById(smallId).innerHTML = small;
}
