<?php
namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller; use App\Models\User; use Illuminate\Http\Request; use Illuminate\Support\Facades\Hash; use Illuminate\Validation\ValidationException;
class AuthController extends Controller {
 public function login(Request $r){$d=$r->validate(['email'=>'required|email','password'=>'required']);$u=User::where('email',$d['email'])->first();if(!$u||!Hash::check($d['password'],$u->password)||!$u->active)throw ValidationException::withMessages(['email'=>'Credentials invalid or account disabled']);return response()->json(['user'=>$u,'token'=>$u->createToken('react')->plainTextToken]);}
 public function me(Request $r){return $r->user();}
 public function logout(Request $r){$r->user()->currentAccessToken()->delete();return response()->json(['message'=>'Logged out']);}
 public function createUser(Request $r){$d=$r->validate(['name'=>'required|string|max:255','email'=>'required|email|unique:users','password'=>'required|string|min:8','role'=>'required|in:CLIENT,LIVREUR,ADMIN','phone'=>'nullable|string']);$u=User::create($d);return response()->json($u,201);}
}
