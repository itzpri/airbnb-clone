const User = require("../models/user");
const {allowedInvite,demoIdentity}=require("../portfolio-guard");

module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
};

module.exports.signup = async (req, res, next) => {
    try {
        let { username, password, invite } = req.body;
        const email=demoIdentity(username);
        if (!email || !allowedInvite(invite) || typeof password !== 'string' || password.length < 12 || password.length > 128 || await User.countDocuments()>=20) {
            req.flash('error','Use an invited fictional demo username and a unique 12–128 character demo password.');
            return res.redirect('/signup');
        }

        const newUser = new User({ email, username });
        const registeredUser = await User.register(newUser, password);


        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }

            req.flash("success", "Welcome to Wanderlust!");
            res.redirect("/listings");
        });

    } catch (e) {

        req.flash("error", "Signup failed. Check your details or choose another username.");
        res.redirect("/signup");
    }
};

module.exports.renderLoginForm = (req,res) => {
    res.render("users/login.ejs");
};

module.exports.login = async(req,res) => {
   req.flash( "success","Welcome back to Wanderlust!");
   let redirectUrl = res.locals.redirectUrl || "/listings";
   res.redirect(redirectUrl);
};

module.exports.logout = (req,res,next) => {
  req.logOut((err) => {
   if(err){
    return next(err);
   }
   req.flash("success", "you are logged out! ");
   res.redirect("/listings");
  })
};

