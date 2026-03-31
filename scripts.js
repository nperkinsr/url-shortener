/////////////////////////////////////////////////////
/////////        GET HTML ELEMENTS       ////////////
/////////////////////////////////////////////////////

var shortenForm = document.getElementById("shorten-form");
var longUrlInput = document.getElementById("long-url");
var shortenButton = document.getElementById("shorten-button");
var resultPanel = document.getElementById("result-panel");
var resultLink = document.getElementById("result-link");
var copyLinkButton = document.getElementById("copy-link-button");

/////////////////////////////////////////////////////
/////////          PAGE STARTUP          ////////////
/////////////////////////////////////////////////////

resultPanel.hidden = true;

/////////////////////////////////////////////////////
/////////        FORM SUBMISSION         ////////////
/////////////////////////////////////////////////////

shortenForm.addEventListener("submit", function (event) {
  event.preventDefault();

  var longUrl = longUrlInput.value;
  longUrl = longUrl.trim();

  resultPanel.hidden = true;
  resultLink.textContent = "";
  resultLink.href = "#";

  if (longUrl === "") {
    return;
  }

  var validUrl = true;
  var checkedUrl;

  // I added this try/catch block because the URL constructor throws an error
  // when the URL is not valid. This way we can catch that error and set validUrl to falsy
  try {
    checkedUrl = new URL(longUrl);
  } catch (error) {
    validUrl = false;
  }

  if (validUrl === true) {
    if (checkedUrl.protocol !== "http:") {
      if (checkedUrl.protocol !== "https:") {
        validUrl = false;
      }
    }
  }

  if (validUrl === false) {
    return;
  }

  shortenButton.disabled = true;

  /////////////////////////////////////////////////////
  /////////        API REQUEST SETUP       ////////////
  /////////////////////////////////////////////////////

  // I added this variable to make the callback name unique for each request
  var callbackName = "makeItTinyCallback" + Date.now();

  // I added this variable to make it clear that we are creating a script tag for the API request
  var scriptTag = document.createElement("script");

  // I added this variable to make it clear that we are encoding the long URL for the API request
  var encodedUrl = encodeURIComponent(longUrl);

  // I added these variables to make it clear what the different parts of the API request URL are
  var apiBaseUrl = "https://is.gd/create.php";
  var formatPart = "format=json";
  var callbackPart = "callback=" + callbackName;
  var urlPart = "url=" + encodedUrl;
  var requestUrl =
    apiBaseUrl + //The API request URL needs the ? before the parameters start
    "?" +
    formatPart + // The API request URL needs the & between parameters
    "&" +
    callbackPart + // The API request URL needs the & between parameters
    "&" +
    urlPart;

  /////////////////////////////////////////////////////
  /////////        API RESPONSE HANDLER     ///////////
  /////////////////////////////////////////////////////

  // I added this function to handle the API response. The API will call this function and pass the data to it when the response is ready
  window[callbackName] = function (data) {
    // I added this line to remove the script tag from the page after the API response is handled, because it is no longer needed
    if (scriptTag.parentNode) {
      scriptTag.parentNode.removeChild(scriptTag);
    }

    // I added this line so the callback function does not stay around after it is used
    delete window[callbackName];

    // This is so the button goes back to its normal state
    shortenButton.disabled = false;

    // This iswha I'm checking
    var apiReturnedShortUrl = false;

    // I added this if statement to make sure there is data first
    if (data) {
      if (data.shorturl) {
        apiReturnedShortUrl = true;
      }
    }

    // I added this if statement so the result only shows when the API really returns a short URL
    if (apiReturnedShortUrl === true) {
      resultLink.textContent = data.shorturl;
      resultLink.href = data.shorturl;
      resultPanel.hidden = false;
    }
  };

  /////////////////////////////////////////////////////
  /////////         SEND API REQUEST       ///////////
  /////////////////////////////////////////////////////

  // I added this line so the script tag knows which API URL to load
  scriptTag.src = requestUrl;

  // I added this line because the browser only makes the request
  // after the script tag is added to the page
  document.body.appendChild(scriptTag);
});

/////////////////////////////////////////////////////
/////////         COPY THE LINK          ////////////
/////////////////////////////////////////////////////

copyLinkButton.addEventListener("click", function () {
  var shortLink = resultLink.textContent;
  shortLink = shortLink.trim();

  if (shortLink === "") {
    return;
  }

  navigator.clipboard
    .writeText(shortLink)
    .then(function () {
      copyLinkButton.setAttribute("aria-label", "Copied");
      copyLinkButton.setAttribute("title", "Copied");

      setTimeout(function () {
        copyLinkButton.setAttribute("aria-label", "Copy short link");
        copyLinkButton.setAttribute("title", "Copy short link");
      }, 1800);
    })
    .catch(function () {});
});
